package com.example.viva.dto;

import lombok.Data;

@Data
public class ProposalRequestDTO {
    private Long senderId;
    private Long receiverId;
    private Long offeredSkillId;
    private Long requestedSkillId;
    private String description;
    private double totalTimeCredits; // How many hours to exchange
}