package com.taskflow.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "notifications")
public class Notification {

    @Id
    private String id;
    private String userId;
    private String content;
    private NotificationType type;
    private String taskId;
    private String taskTitle;
    private boolean isRead;
    private LocalDateTime createdAt;

    public enum NotificationType {
        NEW_TASK,
        TASK_UPDATED,
        DEADLINE_REJECTED,
        DEADLINE_APPROVED,
        CHAT_MESSAGE,
        TASK_ASSIGNED,
        TASK_CLAIMED,
        TASK_COMPLETED,
        UPDATE_REQUESTED,
        DEADLINE_PROPOSAL
    }
}
