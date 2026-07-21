package com.example.viva.controller;

import com.example.viva.dto.ProposalRequestDTO;
import com.example.viva.entity.BarterContract;
import com.example.viva.entity.BarterProposal;
import com.example.viva.service.BarterService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.ArrayList;
import java.util.HashMap;

@RestController
@RequestMapping("/api/v1/barter")
public class BarterController {

    @Autowired
    private BarterService barterService;

    /**
     *  Create a new Proposal
     * URL: POST http://localhost:8080/api/barter/proposal
     */
    @PostMapping("/proposal")
    public ResponseEntity<BarterProposal> createProposal(@RequestBody ProposalRequestDTO dto) {
        BarterProposal proposal = barterService.createProposal(dto);
        return new ResponseEntity<>(proposal, HttpStatus.CREATED);
    }

    /**
     *  Accept a Proposal and start a Contract
     * URL: POST http://localhost:8080/api/barter/proposal/{id}/accept?credits=X
     */
    @PostMapping("/proposal/{id}/accept")
    public ResponseEntity<BarterContract> acceptProposal(
            @PathVariable("id") Long proposalId,
            @RequestParam("credits") double totalCredits) {

        BarterContract contract = barterService.acceptProposal(proposalId, totalCredits);
        return new ResponseEntity<>(contract, HttpStatus.OK);
    }

    /**
     * Get the list of received Proposals
     */
    @GetMapping("/proposals/received/{userId}")
    public ResponseEntity<List<Map<String, Object>>> getReceivedProposals(@PathVariable("userId") Long userId) {
        List<BarterProposal> proposals = barterService.getReceivedProposals(userId);
        List<Map<String, Object>> response = new ArrayList<>();
        for (BarterProposal p : proposals) {
            Map<String, Object> map = new HashMap<>();
            map.put("id", p.getId());
            map.put("senderId", p.getSender().getId());
            map.put("senderName", p.getSender().getUsername());
            map.put("receiverId", p.getReceiver().getId());
            map.put("receiverName", p.getReceiver().getUsername());
            map.put("requestedSkillId", p.getRequestedSkill().getId());
            map.put("requestedSkill", p.getRequestedSkill().getName());
            map.put("offeredSkill", p.getOfferedSkill() != null ? p.getOfferedSkill().getName() : "None (Time Coins)");
            map.put("description", p.getDescription());
            map.put("status", p.getStatus());
            map.put("totalTimeCredits", 1.0); // Default to 1 coin for session exchange
            response.add(map);
        }
        return ResponseEntity.ok(response);
    }

    /**
     * Get the list of sent Proposals
     */
    @GetMapping("/proposals/sent/{userId}")
    public ResponseEntity<List<Map<String, Object>>> getSentProposals(@PathVariable("userId") Long userId) {
        List<BarterProposal> proposals = barterService.getSentProposals(userId);
        List<Map<String, Object>> response = new ArrayList<>();
        for (BarterProposal p : proposals) {
            Map<String, Object> map = new HashMap<>();
            map.put("id", p.getId());
            map.put("senderId", p.getSender().getId());
            map.put("senderName", p.getSender().getUsername());
            map.put("receiverId", p.getReceiver().getId());
            map.put("receiverName", p.getReceiver().getUsername());
            map.put("requestedSkillId", p.getRequestedSkill().getId());
            map.put("requestedSkill", p.getRequestedSkill().getName());
            map.put("offeredSkill", p.getOfferedSkill() != null ? p.getOfferedSkill().getName() : "None (Time Coins)");
            map.put("description", p.getDescription());
            map.put("status", p.getStatus());
            response.add(map);
        }
        return ResponseEntity.ok(response);
    }

    /**
     * Get the list of ongoing Contracts
     */
    @GetMapping("/contracts/user/{userId}")
    public ResponseEntity<List<Map<String, Object>>> getUserContracts(@PathVariable("userId") Long userId) {
        List<BarterContract> contracts = barterService.getUserContracts(userId);
        List<Map<String, Object>> response = new ArrayList<>();
        for (BarterContract c : contracts) {
            Map<String, Object> map = new HashMap<>();
            map.put("id", c.getId());
            map.put("status", c.getStatus());
            map.put("totalTimeCredits", c.getTotalTimeCredits());
            map.put("startDate", c.getStartDate() != null ? c.getStartDate().toString() : "");

            if (c.getProposal() != null) {
                map.put("proposalId", c.getProposal().getId());
                if (c.getProposal().getSender().getId().equals(userId)) {
                    map.put("partnerName", c.getProposal().getReceiver().getUsername());
                    map.put("matchedSkillName", c.getProposal().getRequestedSkill().getName());
                } else {
                    map.put("partnerName", c.getProposal().getSender().getUsername());
                    map.put("matchedSkillName", c.getProposal().getRequestedSkill().getName());
                }
            }
            response.add(map);
        }
        return ResponseEntity.ok(response);
    }
}