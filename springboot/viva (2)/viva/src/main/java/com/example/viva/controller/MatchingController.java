package com.example.viva.controller;

import com.example.viva.dto.MatchedPartnerDTO;
import com.example.viva.service.MatchingAlgorithmService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/match")
public class MatchingController {

    @Autowired
    private MatchingAlgorithmService matchingService;

    /**
     * Get the list of most suitable Barter Partners for the user
     * URL: GET http://localhost:8080/api/match/partners/{userId}
     */
    @GetMapping("/partners/{userId}")
    public ResponseEntity<List<MatchedPartnerDTO>> getPotentialPartners(@PathVariable("userId") Long userId) {
        List<MatchedPartnerDTO> partners = matchingService.findPotentialPartners(userId);
        return ResponseEntity.ok(partners);
    }
}