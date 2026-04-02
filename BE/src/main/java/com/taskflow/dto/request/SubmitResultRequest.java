package com.taskflow.dto.request;

import lombok.Data;

@Data
public class SubmitResultRequest {
    private String resultText;
    private String githubLink;
}
