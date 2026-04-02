package com.taskflow.dto.request;

import com.taskflow.entity.TaskFile;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class TaskFileRequest {

    @NotBlank
    private String taskId;

    @NotNull
    private TaskFile.FileType type;

    private String url;
    private String filePath;
    private String fileName;
    private String description;
    private long size;
}
