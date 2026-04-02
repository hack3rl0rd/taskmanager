package com.taskflow.dto.request;

import com.taskflow.entity.Message;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class MessageRequest {

    @NotBlank
    private String taskId;

    @NotBlank
    private String content;

    private Message.MessageType type = Message.MessageType.TEXT;

    private String metadata;
}
