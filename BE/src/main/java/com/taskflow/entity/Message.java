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
@Document(collection = "messages")
public class Message {

    @Id
    private String id;
    private String taskId;
    private String senderId;
    private String senderName;
    private String senderRole;
    private String content;
    private MessageType type;
    private String metadata;
    private LocalDateTime timestamp;

    public enum MessageType {
        TEXT,
        DEADLINE_PROPOSAL,
        DEADLINE_ACCEPTED,
        DEADLINE_REJECTED,
        FILE_REQUEST,
        TASK_UPDATE
    }
}
