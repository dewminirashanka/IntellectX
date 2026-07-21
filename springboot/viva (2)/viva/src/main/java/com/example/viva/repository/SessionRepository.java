package com.example.viva.repository;

import com.example.viva.entity.Session;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface SessionRepository extends JpaRepository<Session, Long> {
    List<Session> findByHostId(Long hostId);
    List<Session> findBySkillId(Long skillId);
    List<Session> findByStatus(String status);
    List<Session> findByScheduledAtAfterAndStatus(LocalDateTime dateTime, String status);

    /**
     * Find all sessions where the user is either the Host (Teacher) or a registered Participant (Learner).
     */
    @Query("SELECT DISTINCT s FROM Session s WHERE s.host.id = :userId OR s.id IN (SELECT sp.session.id FROM SessionParticipant sp WHERE sp.user.id = :userId)")
    List<Session> findAllSessionsByUserId(@Param("userId") Long userId);
}
