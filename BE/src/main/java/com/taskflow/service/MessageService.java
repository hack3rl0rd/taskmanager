package com.taskflow.service;

import com.taskflow.dto.request.MessageRequest;
import com.taskflow.dto.response.MessageResponse;
import com.taskflow.entity.Message;
import com.taskflow.entity.Notification;
import com.taskflow.entity.Task;
import com.taskflow.entity.User;
import com.taskflow.repository.MessageRepository;
import com.taskflow.repository.TaskRepository;
import com.taskflow.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MessageService {

    private final MessageRepository messageRepository;
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public Message sendMessage(MessageRequest request, String senderEmail) {
        Task task = taskRepository.findById(request.getTaskId())
                .orElseThrow(() -> new com.taskflow.exception.ResourceNotFoundException("Task", request.getTaskId()));

        User sender = userRepository.findByEmail(senderEmail)
                .orElseThrow(() -> new com.taskflow.exception.ResourceNotFoundException("User", senderEmail));

        Message message = Message.builder()
                .taskId(request.getTaskId())
                .senderId(sender.getId())
                .senderName(sender.getName())
                .senderRole(sender.getRole().name())
                .content(request.getContent())
                .type(request.getType() != null ? request.getType() : Message.MessageType.TEXT)
                .metadata(request.getMetadata())
                .timestamp(LocalDateTime.now())
                .build();

        Message saved = messageRepository.save(message);

        String notificationContent = sender.getName() + " sent a message on task: " + task.getTitle();

        if (sender.getRole() == User.Role.USER && task.getAssignedAdmin() != null) {
            notificationService.notifyAssignee(task.getAssignedAdmin(), notificationContent,
                    Notification.NotificationType.CHAT_MESSAGE, task.getId(), task.getTitle());
        } else if ((sender.getRole() == User.Role.ADMIN || sender.getRole() == User.Role.ADMIN_LEADER)) {
            notificationService.notifyUser(task.getCreatedBy(), notificationContent,
                    Notification.NotificationType.CHAT_MESSAGE, task.getId(), task.getTitle());
        }

        return saved;
    }

    public List<MessageResponse> getTaskMessages(String taskId) {
        return messageRepository.findByTaskIdOrderByTimestampAsc(taskId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public Message saveSystemMessage(Message message) {
        return messageRepository.save(message);
    }

    private MessageResponse toResponse(Message m) {
        return MessageResponse.builder()
                .id(m.getId())
                .taskId(m.getTaskId())
                .senderId(m.getSenderId())
                .senderName(m.getSenderName())
                .senderRole(m.getSenderRole())
                .content(m.getContent())
                .type(m.getType())
                .metadata(m.getMetadata())
                .timestamp(m.getTimestamp())
                .build();
    }
}
