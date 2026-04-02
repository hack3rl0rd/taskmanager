package com.taskflow.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Result {
    private String id;
    private String resultText;
    private String githubLink;
    private String resultFileUrl;
    private String submittedBy;
    private LocalDateTime submittedAt;
}
