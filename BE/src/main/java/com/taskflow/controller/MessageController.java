package com.taskflow.controller;

import com.taskflow.dto.request.MessageRequest;
import com.taskflow.dto.response.MessageResponse;
import com.taskflow.entity.Message;
import com.taskflow.service.MessageService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
public class MessageController {

    private final MessageService messageService;

    @GetMapping("/task/{taskId}")
    public ResponseEntity<List<MessageResponse>> getTaskMessages(@PathVariable String taskId) {
        return ResponseEntity.ok(messageService.getTaskMessages(taskId));
    }

    @PostMapping
    public ResponseEntity<Message> sendMessage(@Valid @RequestBody MessageRequest request, Authentication authentication) {
        return ResponseEntity.ok(messageService.sendMessage(request, authentication.getName()));
    }
}
