package com.taskflow.dto.response;

import com.taskflow.entity.Notification;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationResponse {
    private String id;
    private String userId;
    private String content;
    private Notification.NotificationType type;
    private String taskId;
    private String taskTitle;
    private boolean isRead;
    private LocalDateTime createdAt;
}
