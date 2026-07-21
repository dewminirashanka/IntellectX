package com.example.viva.repository;

import com.example.viva.entity.BarterProposal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface BarterProposalRepository extends JpaRepository<BarterProposal, Long> {
    List<BarterProposal> findBySenderId(Long senderId);
    List<BarterProposal> findByReceiverId(Long receiverId);
}