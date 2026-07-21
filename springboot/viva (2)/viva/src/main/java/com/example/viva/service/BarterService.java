package com.example.viva.service;

import com.example.viva.dto.ProposalRequestDTO;
import com.example.viva.entity.BarterContract;
import com.example.viva.entity.BarterProposal;
import com.example.viva.entity.Skill;
import com.example.viva.entity.User;
import com.example.viva.entity.NotificationType;
import com.example.viva.exception.ResourceNotFoundException;
import com.example.viva.repository.BarterContractRepository;
import com.example.viva.repository.BarterProposalRepository;
import com.example.viva.repository.SkillRepository;
import com.example.viva.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class BarterService {

    @Autowired
    private BarterProposalRepository proposalRepository;

    @Autowired
    private BarterContractRepository contractRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SkillRepository skillRepository;

    @Autowired
    private WalletService walletService;

    @Autowired
    private SystemNotificationService notificationService;

    /**
     * 1. Create a new exchange request (Proposal)
     */
    public BarterProposal createProposal(ProposalRequestDTO dto) {
        User sender = userRepository.findById(dto.getSenderId())
                .orElseThrow(() -> new ResourceNotFoundException("Sender not found."));
        User receiver = userRepository.findById(dto.getReceiverId())
                .orElseThrow(() -> new ResourceNotFoundException("Receiver not found."));
        Skill offeredSkill = null;
        if (dto.getOfferedSkillId() != null && dto.getOfferedSkillId() > 0) {
            offeredSkill = skillRepository.findById(dto.getOfferedSkillId()).orElse(null);
        }
        Skill requestedSkill = skillRepository.findById(dto.getRequestedSkillId())
                .orElseThrow(() -> new ResourceNotFoundException("Requested Skill not found."));

        BarterProposal proposal = new BarterProposal();
        proposal.setSender(sender);
        proposal.setReceiver(receiver);
        proposal.setOfferedSkill(offeredSkill);
        proposal.setRequestedSkill(requestedSkill);
        proposal.setDescription(dto.getDescription());
        proposal.setStatus("PENDING");

        BarterProposal savedProposal = proposalRepository.save(proposal);

        try {
            notificationService.createNotification(
                receiver,
                "New Skill Request",
                "You received a new request from " + sender.getUsername() + " for: " + requestedSkill.getName(),
                NotificationType.REQUEST
            );
        } catch (Exception e) {
            System.err.println("Error generating notification for new proposal: " + e.getMessage());
        }

        return savedProposal;
    }

    /**
     * 2. Accept a Proposal and Lock Credits with a Contract (Enterprise Flow)
     */
    @Transactional
    public BarterContract acceptProposal(Long proposalId, double totalCredits) {
        BarterProposal proposal = proposalRepository.findById(proposalId)
                .orElseThrow(() -> new ResourceNotFoundException("Proposal not found. ID: " + proposalId));

        // 1. UPDATE Proposal Status
        proposal.setStatus("ACCEPTED");
        proposalRepository.save(proposal);

        // 2. Create an Auto-Contract
        BarterContract contract = new BarterContract();
        contract.setProposal(proposal);
        contract.setTotalTimeCredits(totalCredits);
        contract.setStatus("ONGOING");
        contract.setStartDate(LocalDate.now());

        BarterContract savedContract = contractRepository.save(contract);

        // 3. LOCK the client's (Sender) Credits via the Wallet Service
        // Here the Sender is the service recipient (learner), so Credits are deducted from their Wallet.
        walletService.lockCredits(proposal.getSender().getId(), totalCredits);

        // Update skill availability to Unavailable so they cannot be requested by others
        if (proposal.getRequestedSkill() != null) {
            proposal.getRequestedSkill().setAvailabilityStatus("Unavailable");
            skillRepository.save(proposal.getRequestedSkill());
        }
        if (proposal.getOfferedSkill() != null) {
            proposal.getOfferedSkill().setAvailabilityStatus("Unavailable");
            skillRepository.save(proposal.getOfferedSkill());
        }

        try {
            notificationService.createNotification(
                proposal.getSender(),
                "Skill Request Confirmed",
                "Your request for skill '" + proposal.getRequestedSkill().getName() + "' has been confirmed by " + proposal.getReceiver().getUsername() + "!",
                NotificationType.SESSION
            );
        } catch (Exception e) {
            System.err.println("Error generating notification for accepted proposal: " + e.getMessage());
        }

        return savedContract;
    }

    public List<BarterProposal> getReceivedProposals(Long userId) {
        return proposalRepository.findByReceiverId(userId);
    }

    public List<BarterProposal> getSentProposals(Long userId) {
        return proposalRepository.findBySenderId(userId);
    }

    public List<BarterContract> getUserContracts(Long userId) {
        return contractRepository.findByProposalSenderIdOrProposalReceiverId(userId, userId);
    }
}