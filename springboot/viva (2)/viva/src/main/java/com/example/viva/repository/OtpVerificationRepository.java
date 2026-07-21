package com.example.viva.repository;

import com.example.viva.entity.OtpVerification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface OtpVerificationRepository extends JpaRepository<OtpVerification, Long> {
    Optional<OtpVerification> findTopByUserIdAndPurposeAndIsVerifiedFalseOrderByCreatedAtDesc(
            Long userId, String purpose);
}
