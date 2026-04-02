package com.taskflow.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import com.taskflow.enums.Priority;
import com.taskflow.enums.TaskType;

@Data
public class CreateTaskRequestV2 {

    @NotBlank
    private String title;

    @NotBlank
    private String description;

    @NotBlank
    private String deadlineRequested;

    @NotNull
    private Priority priority = Priority.MEDIUM;

    private TaskType type = TaskType.NORMAL;
}
