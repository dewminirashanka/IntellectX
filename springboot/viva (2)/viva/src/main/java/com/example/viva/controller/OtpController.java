package com.example.viva.controller;

import com.example.viva.service.OtpService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/otp")
public class OtpController {

    @Autowired
    private OtpService otpService;

    /**
     * Generate OTP for coin transfer verification.
     * URL: POST http://localhost:8080/api/v1/otp/generate
     * Body: { "userId": 1, "purpose": "COIN_TRANSFER" }
     */
    @PostMapping("/generate")
    public ResponseEntity<Map<String, String>> generateOtp(@RequestBody Map<String, Object> request) {
        Long userId = Long.valueOf(request.get("userId").toString());
        String purpose = request.getOrDefault("purpose", "COIN_TRANSFER").toString();

        otpService.generateOtp(userId, purpose);

        return ResponseEntity.ok(Map.of(
                "message", "OTP has been generated and sent (check server console).",
                "purpose", purpose
        ));
    }

    /**
     * Verify OTP code.
     * URL: POST http://localhost:8080/api/v1/otp/verify
     * Body: { "userId": 1, "otpCode": "123456", "purpose": "COIN_TRANSFER" }
     */
    @PostMapping("/verify")
    public ResponseEntity<Map<String, Object>> verifyOtp(@RequestBody Map<String, Object> request) {
        Long userId = Long.valueOf(request.get("userId").toString());
        String otpCode = request.get("otpCode").toString();
        String purpose = request.getOrDefault("purpose", "COIN_TRANSFER").toString();

        boolean valid = otpService.verifyOtp(userId, otpCode, purpose);

        return ResponseEntity.ok(Map.of(
                "verified", valid,
                "message", valid ? "OTP verified successfully!" : "Invalid or expired OTP."
        ));
    }
}
