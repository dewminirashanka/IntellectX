package com.example.viva.service;

import com.example.viva.entity.Skill;
import com.example.viva.entity.User;
import com.example.viva.entity.BarterProposal;
import com.example.viva.entity.BarterContract;
import com.example.viva.exception.ResourceNotFoundException;
import com.example.viva.repository.SkillRepository;
import com.example.viva.repository.UserRepository;
import com.example.viva.repository.UserSkillHaveRepository;
import com.example.viva.repository.UserSkillWantRepository;
import com.example.viva.repository.BarterProposalRepository;
import com.example.viva.repository.BarterContractRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.example.viva.entity.NotificationType;

import java.util.List;

@Service
public class SkillService {

    @Autowired
    private SkillRepository skillRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserSkillHaveRepository userSkillHaveRepository;

    @Autowired
    private UserSkillWantRepository userSkillWantRepository;

    @Autowired
    private BarterProposalRepository barterProposalRepository;

    @Autowired
    private BarterContractRepository barterContractRepository;

    @Autowired
    private SystemNotificationService notificationService;

    /**
     * Retrieve all skills.
     */
    public List<Skill> getAllSkills() {
        return skillRepository.findAll();
    }

    /**
     * Retrieve a skill by its ID.
     */
    public Skill getSkillById(Long id) {
        return skillRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Skill not found with id: " + id));
    }

    /**
     * Retrieve skills by category.
     */
    public List<Skill> getSkillsByCategory(String category) {
        return skillRepository.findByCategory(category);
    }

    /**
     * Create a new skill.
     */
    @Transactional
    public Skill createSkill(Skill skill) {
        skill.setStatus("PENDING");

        if (skill.getUser() != null && skill.getUser().getId() != null) {
            User userFromDb = userRepository.findById(skill.getUser().getId()).orElse(null);
            if (userFromDb != null) {
                skill.setUser(userFromDb);
            }
        }

        Skill savedSkill = skillRepository.save(skill);

        try {
            User admin = userRepository.findByUsername("admin").orElseGet(() -> 
                userRepository.findByEmail("admin@intellectx.lk").orElse(null)
            );

            if (admin != null) {
                String uploaderName = (savedSkill.getUser() != null && savedSkill.getUser().getUsername() != null)
                        ? savedSkill.getUser().getUsername()
                        : "A user";

                notificationService.createNotification(
                    admin,
                    "Skill Approval Request",
                    "New skill listing '" + savedSkill.getName() + "' submitted by " + uploaderName + " requires admin review and approval.",
                    NotificationType.REQUEST
                );
            } else {
                System.err.println("Admin user not found when generating skill registration notification.");
            }
        } catch (Exception e) {
            System.err.println("Error generating admin notification for skill registration: " + e.getMessage());
            e.printStackTrace();
        }

        return savedSkill;
    }

    /**
     * Update an existing skill.
     */
    @Transactional
    public Skill updateSkill(Long id, Skill skillDetails) {
        Skill skill = getSkillById(id);
        skill.setName(skillDetails.getName());
        skill.setDescription(skillDetails.getDescription());
        skill.setCategory(skillDetails.getCategory());
        skill.setSkillLevel(skillDetails.getSkillLevel());
        skill.setAvailabilityStatus(skillDetails.getAvailabilityStatus());
        if (skillDetails.getStatus() != null) {
            skill.setStatus(skillDetails.getStatus());
        }
        if (skillDetails.getRating() != null) {
            skill.setRating(skillDetails.getRating());
        }
        if (skillDetails.getCompletedExchanges() != null) {
            skill.setCompletedExchanges(skillDetails.getCompletedExchanges());
        }
        if (skillDetails.getUser() != null) {
            skill.setUser(skillDetails.getUser());
        }
        return skillRepository.save(skill);
    }

    /**
     * Approve a pending skill.
     */
    @Transactional
    public Skill approveSkill(Long id) {
        Skill skill = getSkillById(id);
        skill.setStatus("APPROVED");
        Skill savedSkill = skillRepository.save(skill);

        if (skill.getUser() != null) {
            try {
                notificationService.createNotification(
                    skill.getUser(),
                    "Skill Approved",
                    "Your custom skill '" + skill.getName() + "' has been approved by the admin and is now live!",
                    NotificationType.SESSION
                );
            } catch (Exception e) {
                System.err.println("Error generating skill approval notification: " + e.getMessage());
            }
        }

        return savedSkill;
    }

    /**
     * Delete a skill by its ID.
     * Cleans up references in user_skills_have, user_skills_want, barter_contracts, and barter_proposals
     * to avoid foreign key constraint violations.
     */
    @Transactional
    public void deleteSkill(Long id) {
        Skill skill = getSkillById(id);

        // 1. Delete matching UserSkillHave records
        userSkillHaveRepository.findAll().stream()
                .filter(u -> u.getSkill().getId().equals(id))
                .forEach(userSkillHaveRepository::delete);

        // 2. Delete matching UserSkillWant records
        userSkillWantRepository.findAll().stream()
                .filter(u -> u.getSkill().getId().equals(id))
                .forEach(userSkillWantRepository::delete);

        // 3. Find and delete barter proposals and their corresponding contracts
        List<BarterProposal> proposals = barterProposalRepository.findAll().stream()
                .filter(p -> (p.getOfferedSkill() != null && p.getOfferedSkill().getId().equals(id)) 
                        || (p.getRequestedSkill() != null && p.getRequestedSkill().getId().equals(id)))
                .toList();

        for (BarterProposal proposal : proposals) {
            // Find contract matching this proposal (if any) and delete it
            barterContractRepository.findAll().stream()
                    .filter(c -> c.getProposal().getId().equals(proposal.getId()))
                    .forEach(barterContractRepository::delete);

            // Delete the proposal
            barterProposalRepository.delete(proposal);
        }

        // 4. Finally, delete the skill itself
        skillRepository.delete(skill);
    }
}
