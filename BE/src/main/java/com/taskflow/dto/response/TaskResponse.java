package com.taskflow.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TaskResponse {
    private String id;
    private Long taskNumber;
    private String title;
    private String description;
    private String type;
    private String status;
    private String priority;
    private LocalDate deadlineRequested;
    private LocalDate deadlineApproved;
    private Object createdBy;
    private Object assignedAdmin;
    private Object assignedBy;
    private LocalDateTime createdAt;
    private LocalDateTime startedAt;
    private LocalDateTime completedAt;
    private Object attachments;
    private Object result;
    private String feedback;
    private String visibility;
    private String visibilityReason;
}
