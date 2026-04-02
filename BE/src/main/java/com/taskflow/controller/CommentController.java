package com.taskflow.controller;

import com.taskflow.dto.request.CreateCommentRequest;
import com.taskflow.entity.Comment;
import com.taskflow.service.CommentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/comments")
@RequiredArgsConstructor
public class CommentController {

    private final CommentService commentService;

    @GetMapping("/task/{taskId}")
    public ResponseEntity<List<Comment>> getCommentsByTask(@PathVariable String taskId) {
        return ResponseEntity.ok(commentService.getByTaskId(taskId));
    }

    @PostMapping
    public ResponseEntity<Comment> createComment(@Valid @RequestBody CreateCommentRequest request, Authentication authentication) {
        return ResponseEntity.ok(commentService.create(request, authentication.getName()));
    }

    @PatchMapping("/{id}/resolve")
    public ResponseEntity<Comment> resolveComment(@PathVariable String id) {
        return ResponseEntity.ok(commentService.resolve(id));
    }
}
