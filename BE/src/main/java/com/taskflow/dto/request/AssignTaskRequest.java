package com.taskflow.dto.request;

import com.taskflow.enums.TaskVisibility;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AssignTaskRequest {

    @NotBlank
    private String adminId;

    private TaskVisibility visibility = TaskVisibility.PRIVATE;
}
