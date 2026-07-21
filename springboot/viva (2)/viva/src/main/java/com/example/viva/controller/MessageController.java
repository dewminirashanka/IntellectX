package com.example.viva.controller;

import com.example.viva.dto.ChatUserDTO;
import com.example.viva.dto.InboxResponseDTO;
import com.example.viva.dto.MessageResponseDTO;
import com.example.viva.dto.SendMessageRequestDTO;
import com.example.viva.service.MessageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/messages")
public class MessageController {

    @Autowired
    private MessageService messageService;

    /**
     * Fetch all users in the system.
     * URL: GET http://localhost:8080/api/v1/messages/users
     */
    @GetMapping("/users")
    public ResponseEntity<List<ChatUserDTO>> getChatUsers() {
        List<ChatUserDTO> users = messageService.getChatUsers();
        return ResponseEntity.ok(users);
    }

    /**
     * Send a private message.
     * URL: POST http://localhost:8080/api/v1/messages/send
     * Body: { "senderId": 1, "receiverId": 2, "messageText": "Hello!" }
     */
    @PostMapping("/send")
    public ResponseEntity<MessageResponseDTO> sendMessage(@RequestBody SendMessageRequestDTO dto) {
        try {
            MessageResponseDTO response = messageService.sendMessage(dto);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    /**
     * Fetch the complete chronological chat history between two specific users.
     * URL: GET http://localhost:8080/api/v1/messages/chat?user1=1&user2=2
     */
    @GetMapping("/chat")
    public ResponseEntity<List<MessageResponseDTO>> getChatHistory(
            @RequestParam("user1") Long user1,
            @RequestParam("user2") Long user2) {
        List<MessageResponseDTO> history = messageService.getChatHistory(user1, user2);
        return ResponseEntity.ok(history);
    }

    /**
     * Fetch a list of recent conversations/chat partners for the logged-in user.
     * URL: GET http://localhost:8080/api/v1/messages/inbox/1
     */
    @GetMapping("/inbox/{userId}")
    public ResponseEntity<List<InboxResponseDTO>> getInbox(@PathVariable("userId") Long userId) {
        List<InboxResponseDTO> inbox = messageService.getInbox(userId);
        return ResponseEntity.ok(inbox);
    }
}
