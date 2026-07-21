package com.example.viva.controller;

import com.example.viva.entity.SupportMessage;
import com.example.viva.entity.NotificationType;
import com.example.viva.repository.SupportMessageRepository;
import com.example.viva.service.SystemNotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import java.util.List;

@RestController
@RequestMapping("/api/v1/support-messages")
@CrossOrigin(origins = "http://localhost:4200")
public class SupportMessageController {

    @Autowired
    private SupportMessageRepository supportMessageRepository;

    @Autowired
    private SystemNotificationService notificationService;

    @PostMapping
    public ResponseEntity<?> createMessage(@RequestBody SupportMessage message) {
        try {
            SupportMessage savedMessage = supportMessageRepository.save(message);
            return ResponseEntity.ok(savedMessage);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to send message: " + e.getMessage());
        }
    }

    @GetMapping
    public ResponseEntity<List<SupportMessage>> getAllMessages() {
        return ResponseEntity.ok(supportMessageRepository.findAllByOrderByCreatedAtDesc());
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<?> markAsRead(@PathVariable Long id) {
        return supportMessageRepository.findById(id).map(msg -> {
            msg.setRead(true);
            supportMessageRepository.save(msg);
            return ResponseEntity.ok().build();
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/reply")
    public ResponseEntity<?> replyToMessage(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        String replyText = payload.get("reply");
        return supportMessageRepository.findById(id).map(msg -> {
            if (msg.getSenderId() != null && msg.getSenderId() > 0) {
                notificationService.createNotification(
                    msg.getSenderId(),
                    "Admin Reply: " + msg.getSubject(),
                    replyText,
                    NotificationType.REQUEST
                );
            }
            msg.setRead(true);
            supportMessageRepository.save(msg);
            return ResponseEntity.ok().build();
        }).orElse(ResponseEntity.notFound().build());
    }
}
