package com.taskflow.dto.response;

import com.taskflow.entity.TaskFile;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TaskFileResponse {
    private String id;
    private String taskId;
    private TaskFile.FileType type;
    private String url;
    private String filePath;
    private String fileName;
    private String description;
    private String uploadedBy;
    private boolean isNew;
    private boolean isPending;
    private long size;
    private LocalDateTime uploadedAt;
}
