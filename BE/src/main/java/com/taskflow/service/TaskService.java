package com.taskflow.service;

import com.taskflow.dto.request.CreateTaskRequest;
import com.taskflow.dto.request.SubmitResultRequest;
import com.taskflow.dto.request.TaskUpdateRequest;
import com.taskflow.entity.Result;
import com.taskflow.entity.Task;
import com.taskflow.entity.User;
import com.taskflow.enums.TaskStatus;
import com.taskflow.enums.TaskType;
import com.taskflow.enums.TaskVisibility;
import com.taskflow.exception.BadRequestException;
import com.taskflow.exception.ResourceNotFoundException;
import com.taskflow.repository.TaskRepository;
import com.taskflow.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicLong;

@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    private static final AtomicLong taskCounter = new AtomicLong(0);

    public List<Task> getAllTasks(String status, String priority, String search, String type) {
        List<Task> tasks = taskRepository.findAll();

        if (status != null && !status.isEmpty()) {
            tasks = tasks.stream().filter(t -> t.getStatus().name().equals(status)).toList();
        }
        if (priority != null && !priority.isEmpty()) {
            tasks = tasks.stream().filter(t -> t.getPriority().name().equals(priority)).toList();
        }
        if (type != null && !type.isEmpty()) {
            tasks = tasks.stream().filter(t -> t.getType() != null && t.getType().name().equals(type)).toList();
        }
        if (search != null && !search.isEmpty()) {
            String s = search.toLowerCase();
            tasks = tasks.stream().filter(t ->
                    t.getTitle().toLowerCase().contains(s) ||
                            t.getDescription().toLowerCase().contains(s)
            ).toList();
        }
        return tasks;
    }

    public Task getById(String id) {
        return taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task", id));
    }

    public synchronized long getNextTaskNumber() {
        List<Task> allTasks = taskRepository.findAll();
        long max = allTasks.stream()
                .filter(t -> t.getTaskNumber() != null)
                .mapToLong(Task::getTaskNumber)
                .max()
                .orElse(0L);
        return max + 1;
    }

    public Task create(CreateTaskRequest request, String userEmail) {
        LocalDate deadline = LocalDate.parse(request.getDeadlineRequested().substring(0, 10), DateTimeFormatter.ISO_LOCAL_DATE);

        Task task = Task.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .deadlineRequested(deadline)
                .priority(request.getPriority())
                .type(request.getType() != null ? request.getType() : TaskType.NORMAL)
                .createdBy(userEmail)
                .status(TaskStatus.PENDING_REVIEW)
                .visibility(TaskVisibility.PRIVATE)
                .createdAt(LocalDateTime.now())
                .taskNumber(getNextTaskNumber())
                .build();

        Task saved = taskRepository.save(task);

        notificationService.notifyAdminLeader(
                "New task created: " + saved.getTitle() + " (Task #" + saved.getTaskNumber() + ")",
                com.taskflow.entity.Notification.NotificationType.NEW_TASK,
                saved.getId(),
                saved.getTitle()
        );

        return saved;
    }

    public Task updateStatus(String id, Map<String, String> body) {
        Task task = getById(id);
        TaskStatus currentStatus = task.getStatus();
        TaskStatus newStatus = TaskStatus.valueOf(body.get("status"));
        String reason = body.get("reason");

        validateStatusTransition(currentStatus, newStatus, reason);

        task.setStatus(newStatus);

        if (newStatus == TaskStatus.DEADLINE_APPROVED && body.containsKey("deadlineApproved") && body.get("deadlineApproved") != null) {
            task.setDeadlineApproved(LocalDate.parse(body.get("deadlineApproved").substring(0, 10), DateTimeFormatter.ISO_LOCAL_DATE));
            task.setStatus(TaskStatus.AVAILABLE);

            notificationService.notifyUser(
                    task.getCreatedBy(),
                    "Your deadline for Task #" + task.getTaskNumber() + " has been approved!",
                    com.taskflow.entity.Notification.NotificationType.DEADLINE_APPROVED,
                    task.getId(),
                    task.getTitle()
            );
        }

        if (newStatus == TaskStatus.DEADLINE_REJECTED) {
            task.setVisibilityReason(reason);

            notificationService.notifyUser(
                    task.getCreatedBy(),
                    "Your deadline for Task #" + task.getTaskNumber() + " was rejected. Reason: " + (reason != null ? reason : "No reason provided"),
                    com.taskflow.entity.Notification.NotificationType.DEADLINE_REJECTED,
                    task.getId(),
                    task.getTitle()
            );
        }

        if (newStatus == TaskStatus.WAITING_UPDATE) {
            notificationService.notifyAssignee(
                    task.getAssignedAdmin(),
                    "Admin requested update on Task #" + task.getTaskNumber(),
                    com.taskflow.entity.Notification.NotificationType.UPDATE_REQUESTED,
                    task.getId(),
                    task.getTitle()
            );
        }

        if (newStatus == TaskStatus.COMPLETED) {
            task.setCompletedAt(LocalDateTime.now());

            notificationService.notifyUser(
                    task.getCreatedBy(),
                    "Task #" + task.getTaskNumber() + " has been completed!",
                    com.taskflow.entity.Notification.NotificationType.TASK_COMPLETED,
                    task.getId(),
                    task.getTitle()
            );
        }

        if (newStatus == TaskStatus.DEADLINE_APPROVED) {
            task.setStatus(TaskStatus.AVAILABLE);
        }

        return taskRepository.save(task);
    }

    private void validateStatusTransition(TaskStatus current, TaskStatus next, String reason) {
        if (current == TaskStatus.PENDING_REVIEW &&
            (next == TaskStatus.DEADLINE_APPROVED || next == TaskStatus.DEADLINE_REJECTED)) {
            return;
        }
        if (current == TaskStatus.AVAILABLE && next == TaskStatus.IN_PROGRESS) {
            return;
        }
        if (current == TaskStatus.IN_PROGRESS && next == TaskStatus.SUBMITTED) {
            return;
        }
        if (current == TaskStatus.IN_PROGRESS && next == TaskStatus.WAITING_UPDATE) {
            return;
        }
        if (current == TaskStatus.IN_PROGRESS && next == TaskStatus.WAITING_ADMIN_REVIEW) {
            return;
        }
        if (current == TaskStatus.SUBMITTED && (next == TaskStatus.COMPLETED || next == TaskStatus.IN_PROGRESS)) {
            return;
        }
        if (current == TaskStatus.WAITING_ADMIN_REVIEW && next == TaskStatus.IN_PROGRESS) {
            return;
        }
        if (current == TaskStatus.DEADLINE_REJECTED && next == TaskStatus.PENDING_REVIEW) {
            return;
        }

        if (current == TaskStatus.DEADLINE_REJECTED && next == TaskStatus.DEADLINE_APPROVED) {
            return;
        }

        throw new BadRequestException(
                String.format("Cannot transition from %s to %s", current.name(), next.name()));
    }

    public Task assign(String id, String adminId, TaskVisibility visibility, String assignerEmail) {
        Task task = getById(id);

        if (task.getStatus() != TaskStatus.AVAILABLE && task.getStatus() != TaskStatus.PENDING_REVIEW) {
            throw new BadRequestException("Task is not available for assignment");
        }

        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new ResourceNotFoundException("User", adminId));

        task.setAssignedAdmin(admin.getEmail());
        task.setAssignedBy(assignerEmail);
        task.setVisibility(visibility);
        task.setStatus(TaskStatus.IN_PROGRESS);

        Task saved = taskRepository.save(task);

        notificationService.notifyUser(
                admin.getEmail(),
                "Task #" + task.getTaskNumber() + " has been assigned to you by Admin Leader",
                com.taskflow.entity.Notification.NotificationType.TASK_ASSIGNED,
                task.getId(),
                task.getTitle()
        );

        return saved;
    }

    public Task claim(String id, String adminEmail) {
        Task task = getById(id);

        if (task.getStatus() != TaskStatus.AVAILABLE) {
            throw new BadRequestException("Task is not available to claim.");
        }

        if (task.getVisibility() != TaskVisibility.PUBLIC) {
            throw new BadRequestException("This task is private and cannot be claimed.");
        }

        task.setAssignedAdmin(adminEmail);
        task.setStatus(TaskStatus.IN_PROGRESS);
        task.setStartedAt(LocalDateTime.now());

        Task saved = taskRepository.save(task);

        notificationService.notifyAdminLeader(
                "Admin " + adminEmail + " claimed Task #" + task.getTaskNumber(),
                com.taskflow.entity.Notification.NotificationType.TASK_CLAIMED,
                task.getId(),
                task.getTitle()
        );

        return saved;
    }

    public Task take(String id, String adminEmail) {
        Task task = getById(id);

        if (task.getStatus() != TaskStatus.AVAILABLE) {
            throw new BadRequestException("Task is not available to take. It must be approved first.");
        }

        task.setAssignedAdmin(adminEmail);
        task.setStatus(TaskStatus.IN_PROGRESS);
        task.setStartedAt(LocalDateTime.now());

        Task saved = taskRepository.save(task);

        notificationService.notifyUser(
                task.getCreatedBy(),
                "Admin " + adminEmail + " has started working on Task #" + task.getTaskNumber(),
                com.taskflow.entity.Notification.NotificationType.TASK_ASSIGNED,
                task.getId(),
                task.getTitle()
        );

        return saved;
    }

    public List<Task> getAvailableTasks() {
        return taskRepository.findAll().stream()
                .filter(t -> t.getStatus() == TaskStatus.AVAILABLE)
                .toList();
    }

    public List<Task> getMyTasks(String adminEmail) {
        return taskRepository.findAll().stream()
                .filter(t -> t.getAssignedAdmin() != null && t.getAssignedAdmin().equals(adminEmail))
                .toList();
    }

    public List<Task> getPublicTasks(String adminEmail) {
        return taskRepository.findAll().stream()
                .filter(t -> t.getVisibility() == TaskVisibility.PUBLIC
                        && t.getStatus() == TaskStatus.AVAILABLE
                        && (t.getAssignedAdmin() == null || !t.getAssignedAdmin().equals(adminEmail)))
                .toList();
    }

    public List<Task> getUserTasks(String userEmail) {
        return taskRepository.findAll().stream()
                .filter(t -> t.getCreatedBy() != null && t.getCreatedBy().equals(userEmail))
                .toList();
    }

    public Task submitResult(String id, SubmitResultRequest request, String userEmail) {
        Task task = getById(id);

        if (task.getStatus() != TaskStatus.IN_PROGRESS && task.getStatus() != TaskStatus.WAITING_UPDATE) {
            throw new BadRequestException("Can only submit result for tasks in progress");
        }

        Result result = Result.builder()
                .resultText(request.getResultText())
                .githubLink(request.getGithubLink())
                .submittedBy(userEmail)
                .submittedAt(LocalDateTime.now())
                .build();
        task.setResult(result);
        task.setStatus(TaskStatus.SUBMITTED);

        notificationService.notifyUser(
                task.getCreatedBy(),
                "Admin submitted result for Task #" + task.getTaskNumber(),
                com.taskflow.entity.Notification.NotificationType.CHAT_MESSAGE,
                task.getId(),
                task.getTitle()
        );

        return taskRepository.save(task);
    }

    public Task userApprove(String id, String userEmail) {
        Task task = getById(id);

        if (task.getStatus() != TaskStatus.SUBMITTED) {
            throw new BadRequestException("Can only approve submitted tasks");
        }

        if (task.getCreatedBy() == null || !task.getCreatedBy().equals(userEmail)) {
            throw new BadRequestException("Only the task creator can approve this task");
        }

        task.setStatus(TaskStatus.COMPLETED);
        task.setCompletedAt(LocalDateTime.now());

        Task saved = taskRepository.save(task);

        notificationService.notifyAdminLeader(
                "Task #" + task.getTaskNumber() + " has been completed and approved by user!",
                com.taskflow.entity.Notification.NotificationType.TASK_COMPLETED,
                task.getId(),
                task.getTitle()
        );

        return saved;
    }

    public Task userRequestChanges(String id, String userEmail, String feedback) {
        Task task = getById(id);

        if (task.getStatus() != TaskStatus.SUBMITTED) {
            throw new BadRequestException("Can only request changes for submitted tasks");
        }

        if (task.getCreatedBy() == null || !task.getCreatedBy().equals(userEmail)) {
            throw new BadRequestException("Only the task creator can request changes");
        }

        task.setStatus(TaskStatus.IN_PROGRESS);
        if (feedback != null && !feedback.isEmpty()) {
            task.setFeedback(feedback);
        }

        notificationService.notifyAssignee(
                task.getAssignedAdmin(),
                "User requested changes on Task #" + task.getTaskNumber() + ": " + (feedback != null ? feedback : ""),
                com.taskflow.entity.Notification.NotificationType.TASK_UPDATED,
                task.getId(),
                task.getTitle()
        );

        return taskRepository.save(task);
    }

    public Task requestUpdate(String id, String reason, String adminEmail) {
        Task task = getById(id);

        if (task.getStatus() != TaskStatus.IN_PROGRESS) {
            throw new BadRequestException("Can only request update for tasks in progress");
        }

        task.setStatus(TaskStatus.WAITING_UPDATE);
        task.setVisibilityReason(reason);

        Task saved = taskRepository.save(task);

        notificationService.notifyUser(
                task.getCreatedBy(),
                "Admin requested you to update Task #" + task.getTaskNumber() + ". Reason: " + (reason != null ? reason : ""),
                com.taskflow.entity.Notification.NotificationType.UPDATE_REQUESTED,
                task.getId(),
                task.getTitle()
        );

        return saved;
    }

    public Task updateTaskFiles(String id, String userEmail) {
        Task task = getById(id);

        if (task.getStatus() != TaskStatus.WAITING_UPDATE) {
            throw new BadRequestException("Task is not waiting for update");
        }

        task.setStatus(TaskStatus.IN_PROGRESS);

        Task saved = taskRepository.save(task);

        notificationService.notifyAssignee(
                task.getAssignedAdmin(),
                "User has updated files for Task #" + task.getTaskNumber(),
                com.taskflow.entity.Notification.NotificationType.TASK_UPDATED,
                task.getId(),
                task.getTitle()
        );

        return saved;
    }

    /**
     * USER adds files to a task that is IN_PROGRESS.
     * Files go through admin review: task → WAITING_ADMIN_REVIEW.
     * Admin is notified immediately.
     */
    public Task addFilesWithReview(String id, String userEmail) {
        Task task = getById(id);

        if (task.getStatus() != TaskStatus.IN_PROGRESS) {
            throw new BadRequestException("Files can only be added through review when task is IN_PROGRESS");
        }

        task.setStatus(TaskStatus.WAITING_ADMIN_REVIEW);
        Task saved = taskRepository.save(task);

        notificationService.notifyAssignee(
                task.getAssignedAdmin(),
                "User added new files on Task #" + task.getTaskNumber() + " — review pending",
                com.taskflow.entity.Notification.NotificationType.TASK_UPDATED,
                task.getId(),
                task.getTitle()
        );

        return saved;
    }

    public Task makePublic(String id, String adminLeaderEmail) {
        Task task = getById(id);
        task.setVisibility(TaskVisibility.PUBLIC);
        return taskRepository.save(task);
    }

    public Task makePrivate(String id, String adminLeaderEmail) {
        Task task = getById(id);
        task.setVisibility(TaskVisibility.PRIVATE);
        return taskRepository.save(task);
    }
}
