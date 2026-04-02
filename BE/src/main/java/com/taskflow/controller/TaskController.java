package com.taskflow.controller;

import com.taskflow.dto.request.CreateTaskRequest;
import com.taskflow.dto.request.SubmitResultRequest;
import com.taskflow.dto.request.TaskFileRequest;
import com.taskflow.dto.response.TaskFileResponse;
import com.taskflow.entity.Task;
import com.taskflow.entity.TaskFile;
import com.taskflow.enums.TaskVisibility;
import com.taskflow.service.TaskFileService;
import com.taskflow.service.TaskService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService taskService;
    private final TaskFileService taskFileService;

    @GetMapping
    public ResponseEntity<List<Task>> getAllTasks(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String type) {
        return ResponseEntity.ok(taskService.getAllTasks(status, priority, search, type));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Task> getTaskById(@PathVariable String id) {
        return ResponseEntity.ok(taskService.getById(id));
    }

    @PostMapping
    public ResponseEntity<Task> createTask(@Valid @RequestBody CreateTaskRequest request, Authentication authentication) {
        return ResponseEntity.ok(taskService.create(request, authentication.getName()));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'ADMIN_LEADER')")
    public ResponseEntity<Task> updateTaskStatus(@PathVariable String id, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(taskService.updateStatus(id, body));
    }

    @PatchMapping("/{id}/assign")
    @PreAuthorize("hasRole('ADMIN_LEADER')")
    public ResponseEntity<Task> assignTask(@PathVariable String id, @RequestBody Map<String, String> body, Authentication authentication) {
        String adminId = body.get("adminId");
        String visibilityStr = body.get("visibility");
        TaskVisibility visibility = (visibilityStr != null)
                ? TaskVisibility.valueOf(visibilityStr)
                : TaskVisibility.PRIVATE;
        return ResponseEntity.ok(taskService.assign(id, adminId, visibility, authentication.getName()));
    }

    @PatchMapping("/{id}/claim")
    @PreAuthorize("hasAnyRole('ADMIN', 'ADMIN_LEADER')")
    public ResponseEntity<Task> claimTask(@PathVariable String id, Authentication authentication) {
        return ResponseEntity.ok(taskService.claim(id, authentication.getName()));
    }

    @PatchMapping("/{id}/take")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Task> takeTask(@PathVariable String id, Authentication authentication) {
        return ResponseEntity.ok(taskService.take(id, authentication.getName()));
    }

    @GetMapping("/available")
    @PreAuthorize("hasAnyRole('ADMIN', 'ADMIN_LEADER')")
    public ResponseEntity<List<Task>> getAvailableTasks() {
        return ResponseEntity.ok(taskService.getAvailableTasks());
    }

    @GetMapping("/public")
    @PreAuthorize("hasAnyRole('ADMIN', 'ADMIN_LEADER')")
    public ResponseEntity<List<Task>> getPublicTasks(Authentication authentication) {
        return ResponseEntity.ok(taskService.getPublicTasks(authentication.getName()));
    }

    @GetMapping("/my-tasks")
    @PreAuthorize("hasAnyRole('ADMIN', 'ADMIN_LEADER')")
    public ResponseEntity<List<Task>> getMyTasks(Authentication authentication) {
        return ResponseEntity.ok(taskService.getMyTasks(authentication.getName()));
    }

    @GetMapping("/user-tasks")
    public ResponseEntity<List<Task>> getUserTasks(Authentication authentication) {
        return ResponseEntity.ok(taskService.getUserTasks(authentication.getName()));
    }

    @PostMapping("/{id}/result")
    @PreAuthorize("hasAnyRole('ADMIN', 'ADMIN_LEADER')")
    public ResponseEntity<Task> submitResult(@PathVariable String id, @RequestBody SubmitResultRequest request, Authentication authentication) {
        return ResponseEntity.ok(taskService.submitResult(id, request, authentication.getName()));
    }

    @PostMapping("/{id}/approve")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<Task> userApproveTask(@PathVariable String id, Authentication authentication) {
        return ResponseEntity.ok(taskService.userApprove(id, authentication.getName()));
    }

    @PostMapping("/{id}/request-changes")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<Task> userRequestChanges(@PathVariable String id, @RequestBody Map<String, String> body, Authentication authentication) {
        return ResponseEntity.ok(taskService.userRequestChanges(id, authentication.getName(), body.get("feedback")));
    }

    @PostMapping("/{id}/request-update")
    @PreAuthorize("hasAnyRole('ADMIN', 'ADMIN_LEADER')")
    public ResponseEntity<Task> requestUpdate(@PathVariable String id, @RequestBody Map<String, String> body, Authentication authentication) {
        return ResponseEntity.ok(taskService.requestUpdate(id, body.get("reason"), authentication.getName()));
    }

    @PostMapping("/{id}/update-files")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<Task> updateTaskFiles(@PathVariable String id, Authentication authentication) {
        return ResponseEntity.ok(taskService.updateTaskFiles(id, authentication.getName()));
    }

    @PatchMapping("/{id}/visibility")
    @PreAuthorize("hasRole('ADMIN_LEADER')")
    public ResponseEntity<Task> setVisibility(@PathVariable String id, @RequestBody Map<String, String> body, Authentication authentication) {
        TaskVisibility visibility = TaskVisibility.valueOf(body.get("visibility"));
        if (visibility == TaskVisibility.PUBLIC) {
            return ResponseEntity.ok(taskService.makePublic(id, authentication.getName()));
        } else {
            return ResponseEntity.ok(taskService.makePrivate(id, authentication.getName()));
        }
    }

    /**
     * USER adds files to an IN_PROGRESS task.
     * Files are saved with isNew=true, isPending=true and task status → WAITING_ADMIN_REVIEW.
     */
    @PostMapping("/{id}/add-files")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<TaskFile> addFileWithReview(@PathVariable String id, @RequestBody TaskFileRequest request, Authentication authentication) {
        request.setTaskId(id);
        TaskFile savedFile = taskFileService.addFile(request, authentication.getName());
        taskService.addFilesWithReview(id, authentication.getName());
        return ResponseEntity.ok(savedFile);
    }

    /**
     * ADMIN: approves files added by a user to an IN_PROGRESS task.
     * Pending files → isPending=false, isNew=false; task status → IN_PROGRESS.
     */
    @PutMapping("/{id}/approve-update")
    @PreAuthorize("hasAnyRole('ADMIN', 'ADMIN_LEADER')")
    public ResponseEntity<Task> approveUpdate(@PathVariable String id, Authentication authentication) {
        return ResponseEntity.ok(taskFileService.approvePendingFiles(id, authentication.getName()));
    }

    /**
     * ADMIN: rejects files added by a user to an IN_PROGRESS task.
     * Pending files are deleted; task status → IN_PROGRESS.
     */
    @PutMapping("/{id}/reject-update")
    @PreAuthorize("hasAnyRole('ADMIN', 'ADMIN_LEADER')")
    public ResponseEntity<Task> rejectUpdate(@PathVariable String id, @RequestBody(required = false) Map<String, String> body, Authentication authentication) {
        String reason = (body != null) ? body.get("reason") : null;
        return ResponseEntity.ok(taskFileService.rejectPendingFiles(id, authentication.getName(), reason));
    }

    /**
     * Legacy file upload endpoint — preserves backward compatibility.
     */
    @PostMapping("/{id}/files")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<TaskFile> addFile(@PathVariable String id, @RequestBody TaskFileRequest request, Authentication authentication) {
        request.setTaskId(id);
        return ResponseEntity.ok(taskFileService.addFile(request, authentication.getName()));
    }

    @GetMapping("/{id}/files")
    public ResponseEntity<List<TaskFileResponse>> getTaskFiles(@PathVariable String id) {
        return ResponseEntity.ok(taskFileService.getTaskFiles(id));
    }

    @PatchMapping("/{id}/files/mark-old")
    @PreAuthorize("hasAnyRole('ADMIN', 'ADMIN_LEADER')")
    public ResponseEntity<Void> markFilesAsOld(@PathVariable String id) {
        taskFileService.markFilesAsOld(id);
        return ResponseEntity.ok().build();
    }
}
