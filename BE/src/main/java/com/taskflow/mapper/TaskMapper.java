package com.taskflow.mapper;

import com.taskflow.entity.Task;
import com.taskflow.entity.User;
import com.taskflow.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class TaskMapper {

    private final UserRepository userRepository;

    public Map<String, Object> toResponse(Task task) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", task.getId());
        map.put("taskNumber", task.getTaskNumber());
        map.put("title", task.getTitle());
        map.put("description", task.getDescription());
        map.put("type", task.getType());
        map.put("status", task.getStatus());
        map.put("priority", task.getPriority());
        map.put("deadlineRequested", task.getDeadlineRequested());
        map.put("deadlineApproved", task.getDeadlineApproved());
        map.put("createdBy", resolveUser(task.getCreatedBy()));
        map.put("assignedAdmin", resolveUser(task.getAssignedAdmin()));
        map.put("assignedBy", resolveUser(task.getAssignedBy()));
        map.put("createdAt", task.getCreatedAt());
        map.put("startedAt", task.getStartedAt());
        map.put("completedAt", task.getCompletedAt());
        map.put("attachments", task.getAttachments() != null ? task.getAttachments() : java.util.Collections.emptyList());
        map.put("result", task.getResult());
        map.put("feedback", task.getFeedback());
        map.put("visibility", task.getVisibility());
        map.put("visibilityReason", task.getVisibilityReason());
        return map;
    }

    private Object resolveUser(String emailOrId) {
        if (emailOrId == null || emailOrId.isBlank()) return null;
        Optional<User> byEmail = userRepository.findByEmail(emailOrId);
        if (byEmail.isPresent()) return toUserMap(byEmail.get());
        Optional<User> byId = userRepository.findById(emailOrId);
        if (byId.isPresent()) return toUserMap(byId.get());
        return emailOrId;
    }

    private Map<String, Object> toUserMap(User u) {
        Map<String, Object> m = new HashMap<>();
        m.put("id", u.getId());
        m.put("email", u.getEmail());
        m.put("name", u.getName());
        m.put("role", u.getRole().name());
        m.put("createdAt", u.getCreatedAt());
        return m;
    }
}
