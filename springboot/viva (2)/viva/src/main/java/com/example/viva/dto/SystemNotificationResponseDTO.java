package com.example.viva.dto;

import com.example.viva.entity.NotificationType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SystemNotificationResponseDTO {
    private Long id;
    private Long userId;
    private String message;
    private String title;
    private NotificationType type;
    private boolean isRead;
    private LocalDateTime createdAt;
}
