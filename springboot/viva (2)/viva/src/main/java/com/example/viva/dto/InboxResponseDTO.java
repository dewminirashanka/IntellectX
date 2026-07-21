package com.example.viva.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class InboxResponseDTO {
    private Long userId;
    private String username;
    private String email;
    private String profileImageUrl;
    private String lastMessageText;
    private LocalDateTime lastMessageTime;
    private boolean isRead;
}
