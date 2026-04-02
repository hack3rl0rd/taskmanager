package com.taskflow.service;

import com.taskflow.dto.request.TaskFileRequest;
import com.taskflow.dto.response.TaskFileResponse;
import com.taskflow.entity.Message;
import com.taskflow.entity.Task;
import com.taskflow.entity.TaskFile;
import com.taskflow.entity.User;
import com.taskflow.enums.TaskStatus;
import com.taskflow.exception.BadRequestException;
import com.taskflow.repository.TaskFileRepository;
import com.taskflow.repository.TaskRepository;
import com.taskflow.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TaskFileService {

    private final TaskFileRepository taskFileRepository;
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final MessageService messageService;

    public TaskFile addFile(TaskFileRequest request, String uploaderEmail) {
        Task task = taskRepository.findById(request.getTaskId())
                .orElseThrow(() -> new com.taskflow.exception.ResourceNotFoundException("Task", request.getTaskId()));

        boolean shouldBePending = task.getStatus() == TaskStatus.IN_PROGRESS;

        TaskFile file = TaskFile.builder()
                .taskId(request.getTaskId())
                .type(request.getType())
                .url(request.getUrl())
                .filePath(request.getFilePath())
                .fileName(request.getFileName())
                .description(request.getDescription())
                .size(request.getSize())
                .uploadedBy(uploaderEmail)
                .isNew(true)
                .isPending(shouldBePending)
                .uploadedAt(LocalDateTime.now())
                .build();

        return taskFileRepository.save(file);
    }

    public List<TaskFileResponse> getTaskFiles(String taskId) {
        return taskFileRepository.findByTaskId(taskId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public void markFilesAsOld(String taskId) {
        List<TaskFile> files = taskFileRepository.findByTaskId(taskId);
        files.forEach(f -> {
            f.setNew(false);
            taskFileRepository.save(f);
        });
    }

    public void deleteFile(String fileId) {
        taskFileRepository.deleteById(fileId);
    }

    /**
     * Admin approves pending files added by a user while task was IN_PROGRESS.
     * - isPending = false, isNew = false
     * - task status reverts to IN_PROGRESS
     */
    public Task approvePendingFiles(String taskId, String adminEmail) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new com.taskflow.exception.ResourceNotFoundException("Task", taskId));

        if (task.getStatus() != TaskStatus.WAITING_ADMIN_REVIEW) {
            throw new BadRequestException("Task is not in WAITING_ADMIN_REVIEW status");
        }

        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new com.taskflow.exception.ResourceNotFoundException("User", adminEmail));

        List<TaskFile> pendingFiles = taskFileRepository.findByTaskId(taskId).stream()
                .filter(TaskFile::isPending)
                .collect(Collectors.toList());

        pendingFiles.forEach(f -> {
            f.setPending(false);
            f.setNew(false);
            taskFileRepository.save(f);
        });

        task.setStatus(TaskStatus.IN_PROGRESS);
        Task saved = taskRepository.save(task);

        notificationService.notifyUser(
                task.getCreatedBy(),
                "Admin " + admin.getName() + " approved your new files for Task #" + task.getTaskNumber(),
                com.taskflow.entity.Notification.NotificationType.TASK_UPDATED,
                task.getId(),
                task.getTitle()
        );

        autoMessageFilesAdded(taskId, adminEmail, pendingFiles);

        return saved;
    }

    /**
     * Admin rejects pending files added by a user while task was IN_PROGRESS.
     * - pending files are deleted
     * - task status reverts to IN_PROGRESS
     */
    public Task rejectPendingFiles(String taskId, String adminEmail, String reason) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new com.taskflow.exception.ResourceNotFoundException("Task", taskId));

        if (task.getStatus() != TaskStatus.WAITING_ADMIN_REVIEW) {
            throw new BadRequestException("Task is not in WAITING_ADMIN_REVIEW status");
        }

        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new com.taskflow.exception.ResourceNotFoundException("User", adminEmail));

        List<TaskFile> pendingFiles = taskFileRepository.findByTaskId(taskId).stream()
                .filter(TaskFile::isPending)
                .collect(Collectors.toList());

        pendingFiles.forEach(f -> taskFileRepository.deleteById(f.getId()));

        task.setStatus(TaskStatus.IN_PROGRESS);
        Task saved = taskRepository.save(task);

        notificationService.notifyUser(
                task.getCreatedBy(),
                "Admin " + admin.getName() + " rejected the new files for Task #" + task.getTaskNumber()
                        + (reason != null && !reason.isBlank() ? ". Reason: " + reason : ""),
                com.taskflow.entity.Notification.NotificationType.TASK_UPDATED,
                task.getId(),
                task.getTitle()
        );

        return saved;
    }

    private void autoMessageFilesAdded(String taskId, String senderEmail, List<TaskFile> files) {
        if (files.isEmpty()) return;

        StringBuilder content = new StringBuilder("Admin reviewed and approved new files:\n");
        for (TaskFile f : files) {
            content.append("• ").append(f.getFileName() != null ? f.getFileName() : f.getUrl()).append("\n");
        }

        try {
            User sender = userRepository.findByEmail(senderEmail).orElse(null);
            String senderName = sender != null ? sender.getName() : "Admin";
            String senderRole = sender != null ? sender.getRole().name() : "ADMIN";

            Message autoMsg = Message.builder()
                    .taskId(taskId)
                    .senderId(sender != null ? sender.getId() : "system")
                    .senderName(senderName)
                    .senderRole(senderRole)
                    .content(content.toString())
                    .type(Message.MessageType.TASK_UPDATE)
                    .timestamp(LocalDateTime.now())
                    .build();
            messageService.saveSystemMessage(autoMsg);
        } catch (Exception ignored) {
        }
    }

    private TaskFileResponse toResponse(TaskFile f) {
        return TaskFileResponse.builder()
                .id(f.getId())
                .taskId(f.getTaskId())
                .type(f.getType())
                .url(f.getUrl())
                .filePath(f.getFilePath())
                .fileName(f.getFileName())
                .description(f.getDescription())
                .uploadedBy(f.getUploadedBy())
                .isNew(f.isNew())
                .isPending(f.isPending())
                .size(f.getSize())
                .uploadedAt(f.getUploadedAt())
                .build();
    }
}
