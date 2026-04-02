package com.taskflow.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class TaskUpdateRequest {

    @NotBlank
    private String taskId;

    private String title;
    private String description;

    @NotNull
    private java.time.LocalDate deadlineRequested;

    private java.time.LocalDate deadlineApproved;

    private com.taskflow.enums.Priority priority;
}
