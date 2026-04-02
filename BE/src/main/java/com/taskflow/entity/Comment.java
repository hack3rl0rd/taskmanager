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
@Document(collection = "comments")
public class Comment {

    @Id
    private String id;
    private String taskId;
    private String userId;
    private String content;
    private Integer startOffset;
    private Integer endOffset;
    private String parentId;
    private boolean resolved;
    private LocalDateTime createdAt;
}
