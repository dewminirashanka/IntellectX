package com.example.viva.dto;

import lombok.Data;

@Data
public class SendMessageRequestDTO {
    private Long senderId;
    private Long receiverId;
    private String messageText;
}
