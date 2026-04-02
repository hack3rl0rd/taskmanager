package com.taskflow.service;

import com.taskflow.dto.request.CreateCommentRequest;
import com.taskflow.entity.Comment;
import com.taskflow.exception.ResourceNotFoundException;
import com.taskflow.repository.CommentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CommentService {

    private final CommentRepository commentRepository;

    public List<Comment> getByTaskId(String taskId) {
        return commentRepository.findByTaskId(taskId);
    }

    public Comment create(CreateCommentRequest request, String userEmail) {
        Comment.CommentBuilder builder = Comment.builder()
                .taskId(request.getTaskId())
                .content(request.getContent())
                .userId(userEmail)
                .startOffset(request.getStartOffset())
                .endOffset(request.getEndOffset())
                .resolved(false)
                .createdAt(LocalDateTime.now());
        if (request.getParentId() != null && !request.getParentId().isBlank()) {
            builder.parentId(request.getParentId());
        }
        return commentRepository.save(builder.build());
    }

    public Comment resolve(String id) {
        Comment comment = commentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Comment", id));
        comment.setResolved(true);
        return commentRepository.save(comment);
    }
}
