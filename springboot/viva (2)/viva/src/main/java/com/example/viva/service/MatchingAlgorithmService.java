package com.example.viva.service;

import com.example.viva.dto.MatchedPartnerDTO;
import com.example.viva.entity.UserSkillHave;
import com.example.viva.entity.UserSkillWant;
import com.example.viva.repository.UserSkillHaveRepository;
import com.example.viva.repository.UserSkillWantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class MatchingAlgorithmService {

    @Autowired
    private UserSkillHaveRepository skillHaveRepository;

    @Autowired
    private UserSkillWantRepository skillWantRepository;

    /**
     * 🧠 SMART MATCHING ALGORITHM - User kenekta igena ganna one skills thiyena anith users la innawada kiyala hoyana function eka
     */
    public List<MatchedPartnerDTO> findPotentialPartners(Long userId) {
        // 1. Me user ta igena ganna one (SkillWant) skills DB eken aragena myWants list ekata dagan nawa
        List<UserSkillWant> myWants = skillWantRepository.findByUserId(userId);

        // 2. Me user ta one wena Skill IDs tika wendama extract karala list ekak hadagannawa
        List<Long> wantedSkillIds = myWants.stream()
                .map(want -> want.getSkill().getId())
                .collect(Collectors.toList());

        // 3. System eke inna anith okkoma users la langa thiyena (SkillHave) skills DB eken gannawa
        List<UserSkillHave> allHaves = skillHaveRepository.findAll();

        List<MatchedPartnerDTO> matchedPartners = new ArrayList<>();

        // 4. Algorithm Loop eka - Anith users la ge skills me user ta one skills ekka match wenawada balanawa
        for (UserSkillHave have : allHaves) {
            // Me user wa eyatama match wena eka nawathwana (Prevent self-matching)
            if (have.getUser().getId().equals(userId)) {
                continue; // Eyawa skip karannawa
            }

            // Skill eka busy/in-contract (Unavailable) nam match wela pannan na, skip karannawa
            if (have.getSkill() != null && "Unavailable".equalsIgnoreCase(have.getSkill().getAvailabilityStatus())) {
                continue;
            }

            // Anith kena langa thiyena skill ID eka me user ta one skill IDs list eka athule thiyenawada balanawa
            if (wantedSkillIds.contains(have.getSkill().getId())) {
                // Match une nam, e user ge wisthara MatchedPartnerDTO object ekak widihata list ekata ekathu karannawa
                matchedPartners.add(new MatchedPartnerDTO(
                        have.getUser().getId(),
                        have.getUser().getUsername(),
                        have.getSkill().getName(),
                        have.getSkill().getCategory()
                ));
            }
        }

        // Match una partners la list eka return karannawa
        return matchedPartners;
    }
}