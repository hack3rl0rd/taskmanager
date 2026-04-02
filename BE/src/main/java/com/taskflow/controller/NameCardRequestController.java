package com.taskflow.controller;

import com.taskflow.entity.Task;
import com.taskflow.service.NameCardRequestService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/name-card-requests")
@RequiredArgsConstructor
public class NameCardRequestController {

    private final NameCardRequestService nameCardRequestService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'ADMIN_LEADER')")
    public ResponseEntity<List<Task>> getAllNameCardRequests() {
        return ResponseEntity.ok(nameCardRequestService.getAll());
    }

    @GetMapping("/pending")
    @PreAuthorize("hasAnyRole('ADMIN', 'ADMIN_LEADER')")
    public ResponseEntity<List<Task>> getPendingNameCardRequests() {
        return ResponseEntity.ok(nameCardRequestService.getPending());
    }

    @PostMapping
    public ResponseEntity<Task> createNameCardRequest(@RequestBody Map<String, String> body, Authentication authentication) {
        return ResponseEntity.ok(nameCardRequestService.create(body, authentication.getName()));
    }
}
