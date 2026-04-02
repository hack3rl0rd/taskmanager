package com.taskflow.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateCommentRequest {

    @NotBlank
    private String taskId;

    @NotBlank
    private String content;

    private Integer startOffset;
    private Integer endOffset;
    private String parentId;
}
