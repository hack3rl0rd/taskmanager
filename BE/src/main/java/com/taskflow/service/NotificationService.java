package com.taskflow.service;

import com.taskflow.dto.response.NotificationResponse;
import com.taskflow.entity.Notification;
import com.taskflow.repository.NotificationRepository;
import com.taskflow.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public void createNotification(String userId, String content, Notification.NotificationType type,
                                   String taskId, String taskTitle) {
        Notification notification = Notification.builder()
                .userId(userId)
                .content(content)
                .type(type)
                .taskId(taskId)
                .taskTitle(taskTitle)
                .isRead(false)
                .createdAt(LocalDateTime.now())
                .build();
        notificationRepository.save(notification);
    }

    public void notifyAdmins(String content, Notification.NotificationType type, String taskId, String taskTitle) {
        userRepository.findAll().stream()
                .filter(u -> u.getRole() == com.taskflow.entity.User.Role.ADMIN ||
                             u.getRole() == com.taskflow.entity.User.Role.ADMIN_LEADER)
                .forEach(admin -> createNotification(admin.getId(), content, type, taskId, taskTitle));
    }

    public void notifyAdminLeader(String content, Notification.NotificationType type, String taskId, String taskTitle) {
        userRepository.findAll().stream()
                .filter(u -> u.getRole() == com.taskflow.entity.User.Role.ADMIN_LEADER)
                .forEach(leader -> createNotification(leader.getId(), content, type, taskId, taskTitle));
    }

    public void notifyUser(String userId, String content, Notification.NotificationType type, String taskId, String taskTitle) {
        createNotification(userId, content, type, taskId, taskTitle);
    }

    public void notifyAssignee(String assigneeEmail, String content, Notification.NotificationType type,
                                String taskId, String taskTitle) {
        userRepository.findByEmail(assigneeEmail).ifPresent(user ->
                createNotification(user.getId(), content, type, taskId, taskTitle));
    }

    public List<NotificationResponse> getUserNotifications(String userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<NotificationResponse> getUnreadNotifications(String userId) {
        return notificationRepository.findByUserIdAndIsReadFalseOrderByCreatedAtDesc(userId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public long getUnreadCount(String userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    public void markAsRead(String notificationId) {
        notificationRepository.findById(notificationId).ifPresent(n -> {
            n.setRead(true);
            notificationRepository.save(n);
        });
    }

    public void markAllAsRead(String userId) {
        notificationRepository.findByUserIdAndIsReadFalseOrderByCreatedAtDesc(userId)
                .forEach(n -> {
                    n.setRead(true);
                    notificationRepository.save(n);
                });
    }

    private NotificationResponse toResponse(Notification n) {
        return NotificationResponse.builder()
                .id(n.getId())
                .userId(n.getUserId())
                .content(n.getContent())
                .type(n.getType())
                .taskId(n.getTaskId())
                .taskTitle(n.getTaskTitle())
                .isRead(n.isRead())
                .createdAt(n.getCreatedAt())
                .build();
    }
}
