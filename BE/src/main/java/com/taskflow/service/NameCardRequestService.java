package com.taskflow.service;

import com.taskflow.entity.Task;
import com.taskflow.enums.Priority;
import com.taskflow.enums.TaskStatus;
import com.taskflow.enums.TaskType;
import com.taskflow.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class NameCardRequestService {

    private final TaskRepository taskRepository;

    public List<Task> getAll() {
        return taskRepository.findAll().stream()
                .filter(t -> t.getType() == TaskType.NAME_CARD)
                .toList();
    }

    public List<Task> getPending() {
        return taskRepository.findAll().stream()
                .filter(t -> t.getType() == TaskType.NAME_CARD)
                .filter(t -> t.getStatus() == TaskStatus.PENDING_REVIEW || t.getStatus() == TaskStatus.DEADLINE_APPROVED)
                .toList();
    }

    public Task create(Map<String, String> body, String userEmail) {
        Task task = Task.builder()
                .title("Name Card: " + body.get("fullName"))
                .description(String.format("Full Name: %s\nPosition: %s\nCompany: %s\nPhone: %s\nEmail: %s\nAddress: %s\nDesign Notes: %s",
                        body.get("fullName"),
                        body.get("position"),
                        body.get("company"),
                        body.get("phone"),
                        body.get("email"),
                        body.get("address"),
                        body.get("designNotes") != null ? body.get("designNotes") : ""))
                .type(TaskType.NAME_CARD)
                .status(TaskStatus.PENDING_REVIEW)
                .priority(Priority.MEDIUM)
                .createdBy(userEmail)
                .createdAt(LocalDateTime.now())
                .build();
        return taskRepository.save(task);
    }
}
