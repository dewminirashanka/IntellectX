package com.example.viva.service;

import com.example.viva.dto.LoginRequestDTO;
import com.example.viva.dto.LoginResponseDTO;
import com.example.viva.dto.RegisterRequestDTO;
import com.example.viva.dto.RegisterResponseDTO;
import com.example.viva.entity.Role;
import com.example.viva.entity.Wallet;
import com.example.viva.entity.User;
import com.example.viva.repository.RoleRepository;
import com.example.viva.repository.WalletRepository;
import com.example.viva.repository.UserRepository;
import com.example.viva.security.JwtTokenProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.Optional;
import java.util.Set;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private WalletRepository walletRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @Autowired
    private PasswordEncoder passwordEncoder;

    /**
     * Authenticate user with Spring Security and return JWT token.
     */
    /**
     * User login wena function eka - Spring Security & JWT Token use karala login karagannawa
     */
    public LoginResponseDTO login(LoginRequestDTO dto) {
        try {
            // Username saha password Spring Security manager ekata dila check karagannawa
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(dto.getUsername(), dto.getPassword()));

            // User hari nam secure JWT token ekak generate karagannawa frontend ekata danna
            String jwt = jwtTokenProvider.generateToken(authentication);

            // User account eka DB eken aragena active da kiyala balanawa
            User user = userRepository.findByUsername(dto.getUsername()).orElse(null);
            if (user == null || !user.isActive()) {
                return new LoginResponseDTO(null, null, null, null,
                        "Your account has been deactivated.", false);
            }

            // Successfully login unaama JWT token ekath ekka response eka yawanawa
            return new LoginResponseDTO(
                    user.getId(),
                    user.getUsername(),
                    user.getEmail(),
                    jwt,
                    "Login successful!",
                    true
            );
        } catch (AuthenticationException e) {
            // Password hari username hari waradi nam error message eka yawanawa
            return new LoginResponseDTO(null, null, null, null,
                    "Invalid username or password.", false);
        }
    }

    /**
     * Aluth user register wena function eka - Password hash karala, Starter 5 coins dila wallet eka create කරනවා
     */
    @Transactional // Database operations okkoma eka transaction ekak widihata wada karanna
    public RegisterResponseDTO register(RegisterRequestDTO dto) {
        // Kalin me username eka use karala thiyenawada kiyala DB eken check karagannawa
        if (userRepository.findByUsername(dto.getUsername()).isPresent()) {
            return new RegisterResponseDTO(null, null, null,
                    "Username '" + dto.getUsername() + "' is already taken.", false);
        }

        // Kalin me email eka register wela thiyenawada kiyala check karagannawa
        if (userRepository.findByEmail(dto.getEmail()).isPresent()) {
            return new RegisterResponseDTO(null, null, null,
                    "An account with this email already exists.", false);
        }

        // Aluth User entity object ekak hadala, password eka BCrypt walin encrypt/hash karala DB eකේ save karagannawa
        User user = new User();
        user.setUsername(dto.getUsername());
        user.setEmail(dto.getEmail());
        user.setPassword(passwordEncoder.encode(dto.getPassword())); // Password encrypt karana thana
        user.setBio(dto.getBio());
        user.setReputationScore(100); // Mulinma 100 default reputation eka denda
        user.setActive(true);

        // User ta default ROLE_USER kiyana role eka assign karagannawa
        Role userRole = roleRepository.findByRoleName("ROLE_USER")
                .orElseGet(() -> {
                    Role newRole = new Role();
                    newRole.setRoleName("ROLE_USER");
                    return roleRepository.save(newRole);
                });
        Set<Role> roles = new HashSet<>();
        roles.add(userRole);
        user.setRoles(roles);

        // User wa DB eka athule save karagannawa
        User savedUser = userRepository.save(user);

        // User register unama auto eyaata Wallet ekak create karala starter 5.0 coins denawa
        Wallet wallet = new Wallet();
        wallet.setUser(savedUser); // Wallet eka me user ta link karannawa
        wallet.setBalanceCoins(5.0); // System ekata aluthen 5.0 coins generate karala denawa
        wallet.setLockedCoins(0.0); // Mulin locked coins 0යි
        wallet.setTotalEarned(5.0); // Starter coins earned widihata set karannawa
        walletRepository.save(wallet); // Wallet eka DB eke save karannawa

        return new RegisterResponseDTO(
                savedUser.getId(),
                savedUser.getUsername(),
                savedUser.getEmail(),
                "Registration successful! Welcome to IntellectX. You've received 5 starter coins! 🎉",
                true
        );
    }
}
