package com.example.viva.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ResourceUploadRewardResponse {
    private boolean success;
    private String message;
    private boolean limitReached;
}
