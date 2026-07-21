package com.example.viva.service;

import com.example.viva.entity.OtpVerification;
import com.example.viva.entity.User;
import com.example.viva.repository.OtpVerificationRepository;
import com.example.viva.repository.UserRepository;
import com.example.viva.exception.ResourceNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Random;

@Service
public class OtpService {

    @Autowired
    private OtpVerificationRepository otpRepository;

    @Autowired
    private UserRepository userRepository;

    private static final int OTP_EXPIRY_MINUTES = 5;

    /**
     * Generate a 6-digit OTP for the given user and purpose.
     * Mock delivery: OTP is printed to console (no real email/SMS).
     */
    @Transactional
    public String generateOtp(Long userId, String purpose) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));

        String otpCode = String.format("%06d", new Random().nextInt(999999));

        OtpVerification otp = new OtpVerification();
        otp.setUser(user);
        otp.setOtpCode(otpCode);
        otp.setPurpose(purpose);
        otp.setExpiresAt(LocalDateTime.now().plusMinutes(OTP_EXPIRY_MINUTES));
        otp.setVerified(false);

        otpRepository.save(otp);

        // Mock delivery — log to console
        System.out.println("============================================");
        System.out.println("  [MOCK OTP] User: " + user.getUsername());
        System.out.println("  [MOCK OTP] Purpose: " + purpose);
        System.out.println("  [MOCK OTP] Code: " + otpCode);
        System.out.println("  [MOCK OTP] Expires in: " + OTP_EXPIRY_MINUTES + " minutes");
        System.out.println("============================================");

        return otpCode;
    }

    /**
     * Verify the OTP code for a given user and purpose.
     * Returns true if the OTP is valid and not expired.
     */
    @Transactional
    public boolean verifyOtp(Long userId, String otpCode, String purpose) {
        OtpVerification otp = otpRepository
                .findTopByUserIdAndPurposeAndIsVerifiedFalseOrderByCreatedAtDesc(userId, purpose)
                .orElse(null);

        if (otp == null) {
            return false;
        }

        // Check expiry
        if (LocalDateTime.now().isAfter(otp.getExpiresAt())) {
            return false;
        }

        // Check code match
        if (!otp.getOtpCode().equals(otpCode)) {
            return false;
        }

        // Mark as verified
        otp.setVerified(true);
        otpRepository.save(otp);
        return true;
    }
}
