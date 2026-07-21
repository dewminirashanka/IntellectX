package com.example.viva.controller;

import com.example.viva.dto.LoginRequestDTO;
import com.example.viva.dto.LoginResponseDTO;
import com.example.viva.dto.RegisterRequestDTO;
import com.example.viva.dto.RegisterResponseDTO;
import com.example.viva.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

// IntellectX Authentication Controller - User Login and Regi stration Endpoints
@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    /**
      User Login API Endpoint — User username/password check karala JWT token eka return karanw.
     */
    @PostMapping("/login")
    public ResponseEntity<LoginResponseDTO> login(@RequestBody LoginRequestDTO dto) {
        // AuthService eke login function ekata DTO eka yawanawa
        LoginResponseDTO response = authService.login(dto);
        if (response.isSuccess()) {
            return ResponseEntity.ok(response); // Login Hari nam HTTP 200 OK ekka response eka yawanawa
        } else {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response); // Log in waradi nam HTTP 401 yawanawa
        }
    }

    /**
      User Registration API Endpoint — Aluth user kenek register karayi (BCrypt password hash + Initial 5 coins wallet setup).
     */
    @PostMapping("/register")
    public ResponseEntity<RegisterResponseDTO> register(@RequestBody RegisterRequestDTO dto) {
        // AuthService eke register function ekata DTO eka yawanawa
        RegisterResponseDTO response = authService.register(dto);
        if (response.isSuccess()) {
            return ResponseEntity.status(HttpStatus.CREATED).body(response); // Register sucess nam HTTP 201 Created yawanawa
        } else {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(response); // Email/Username duplicates thiyenam HTTP 409 Conflict yawanawa
        }
    }
}
