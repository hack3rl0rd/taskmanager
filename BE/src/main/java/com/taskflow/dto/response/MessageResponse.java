package com.taskflow.dto.response;

import com.taskflow.entity.Message;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MessageResponse {
    private String id;
    private String taskId;
    private String senderId;
    private String senderName;
    private String senderRole;
    private String content;
    private Message.MessageType type;
    private String metadata;
    private LocalDateTime timestamp;
}
