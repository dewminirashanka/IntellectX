package com.example.viva.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class RegisterResponseDTO {
    private Long userId;
    private String username;
    private String email;
    private String message;
    private boolean success;
}
