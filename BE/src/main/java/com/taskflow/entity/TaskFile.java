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
@Document(collection = "task_files")
public class TaskFile {

    @Id
    private String id;
    private String taskId;
    private FileType type;
    private String url;
    private String filePath;
    private String fileName;
    private String description;
    private String uploadedBy;
    private boolean isNew;
    private boolean isPending;
    private long size;
    private LocalDateTime uploadedAt;

    public enum FileType {
        FILE,
        LINK
    }
}
