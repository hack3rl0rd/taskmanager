package com.taskflow.mapper;

import com.taskflow.entity.Comment;
import com.taskflow.entity.User;
import com.taskflow.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class CommentMapper {

    private final UserRepository userRepository;

    public Map<String, Object> toResponse(Comment comment) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", comment.getId());
        map.put("taskId", comment.getTaskId());
        map.put("content", comment.getContent());
        map.put("userId", comment.getUserId());
        map.put("author", resolveUser(comment.getUserId()));
        map.put("startOffset", comment.getStartOffset());
        map.put("endOffset", comment.getEndOffset());
        map.put("parentId", comment.getParentId());
        map.put("resolved", comment.isResolved());
        map.put("createdAt", comment.getCreatedAt());
        return map;
    }

    public List<Map<String, Object>> toResponseList(List<Comment> comments) {
        return comments.stream().map(this::toResponse).collect(Collectors.toList());
    }

    private Object resolveUser(String emailOrId) {
        if (emailOrId == null || emailOrId.isBlank()) return null;
        Optional<User> byEmail = userRepository.findByEmail(emailOrId);
        if (byEmail.isPresent()) return toUserMap(byEmail.get());
        Optional<User> byId = userRepository.findById(emailOrId);
        if (byId.isPresent()) return toUserMap(byId.get());
        return null;
    }

    private Map<String, Object> toUserMap(User u) {
        Map<String, Object> m = new HashMap<>();
        m.put("id", u.getId());
        m.put("email", u.getEmail());
        m.put("name", u.getName());
        m.put("role", u.getRole().name());
        return m;
    }
}
