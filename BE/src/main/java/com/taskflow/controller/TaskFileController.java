package com.taskflow.controller;

import com.taskflow.dto.request.TaskFileRequest;
import com.taskflow.dto.response.TaskFileResponse;
import com.taskflow.entity.TaskFile;
import com.taskflow.service.TaskFileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/task-files")
@RequiredArgsConstructor
public class TaskFileController {

    private final TaskFileService taskFileService;

    @GetMapping("/task/{taskId}")
    public ResponseEntity<List<TaskFileResponse>> getTaskFiles(@PathVariable String taskId) {
        return ResponseEntity.ok(taskFileService.getTaskFiles(taskId));
    }

    @PostMapping
    public ResponseEntity<TaskFile> addFile(@Valid @RequestBody TaskFileRequest request, Authentication authentication) {
        return ResponseEntity.ok(taskFileService.addFile(request, authentication.getName()));
    }

    @PatchMapping("/task/{taskId}/mark-old")
    public ResponseEntity<Void> markFilesAsOld(@PathVariable String taskId) {
        taskFileService.markFilesAsOld(taskId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{fileId}")
    public ResponseEntity<Void> deleteFile(@PathVariable String fileId) {
        taskFileService.deleteFile(fileId);
        return ResponseEntity.ok().build();
    }
}
