package com.taskflow.entity;

import com.taskflow.enums.Priority;
import com.taskflow.enums.TaskStatus;
import com.taskflow.enums.TaskType;
import com.taskflow.enums.TaskVisibility;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "tasks")
public class Task {

    @Id
    private String id;
    private Long taskNumber;
    private String title;
    private String description;
    private TaskType type;
    private TaskStatus status;
    private Priority priority;
    private LocalDate deadlineRequested;
    private LocalDate deadlineApproved;
    private String createdBy;
    private String assignedAdmin;
    private String assignedBy;
    private LocalDateTime createdAt;
    private LocalDateTime startedAt;
    private LocalDateTime completedAt;
    private String assignedTo;
    @Builder.Default
    private List<Attachment> attachments = new ArrayList<>();
    private Result result;
    private String feedback;
    @Builder.Default
    private TaskVisibility visibility = TaskVisibility.PRIVATE;
    private String visibilityReason;
}
