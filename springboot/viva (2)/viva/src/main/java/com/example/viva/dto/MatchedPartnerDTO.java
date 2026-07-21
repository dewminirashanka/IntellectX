package com.example.viva.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class MatchedPartnerDTO {
    private Long partnerId;
    private String partnerUsername;
    private String matchedSkillName;
    private String category;
}