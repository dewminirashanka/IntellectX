package com.example.viva.config;

import com.example.viva.security.JwtAuthenticationEntryPoint;
import com.example.viva.security.JwtAuthenticationFilter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

// IntellectX Security Configuration — Spring Security, CORS, JWT Filter, and Password Hashing
@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    @Autowired
    private JwtAuthenticationEntryPoint unauthorizedHandler;

    @Autowired
    private JwtAuthenticationFilter jwtAuthenticationFilter;

    // Password Encoders — Passwords text nethuwa BCrypt walin hash karala DB eke save karanawa
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration authConfig) throws Exception {
        return authConfig.getAuthenticationManager();
    }

    // CORS Configuration — Angular frontend (localhost:4200) ekt Spring Boot backend (localhost:8080) ekka katha karanna awasara denawa
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.of("http://localhost:4200")); // Angular application origin
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);
        configuration.setExposedHeaders(List.of("Authorization"));

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    // Security — API Request Auth rules hadanawa
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource())) // CORS active karayi
            .csrf(csrf -> csrf.disable()) // REST API nisa CSRF disable karayi
            .exceptionHandling(ex -> ex.authenticationEntryPoint(unauthorizedHandler)) // Auth nethuwa request aawoth 401 error handler
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)) // HTTP Session nethuwa JWT stateless security
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/v1/auth/**").permitAll() // Login/Register endpoints onama Open (Public access)
                .requestMatchers("/api/v1/otp/**").permitAll() // OTP Verification endpoints open
                .requestMatchers("/uploads/**").permitAll() // Static profile/resource uploads open
                .requestMatchers("/error").permitAll()
                .requestMatchers("/", "/index.html", "/favicon.ico", "/*.js", "/*.css", "/*.png", "/*.mp4").permitAll()
                .anyRequest().authenticated() // Anith hama API request ekaktm JWT Auth Token thiyenne ona
            );

        // Standard UsernamePassword Authentication filter ekata  kalin JWT Token validation filter eka run karanwa
        http.addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
