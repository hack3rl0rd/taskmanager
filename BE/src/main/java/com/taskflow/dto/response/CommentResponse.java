package com.taskflow.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CommentResponse {
    private String id;
    private String taskId;
    private String content;
    private Object author;
    private Integer startOffset;
    private Integer endOffset;
    private String parentId;
    private Boolean resolved;
    private LocalDateTime createdAt;
}
