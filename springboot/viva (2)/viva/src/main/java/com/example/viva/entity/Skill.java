package com.example.viva.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "skills")
@Data
@NoArgsConstructor
public class Skill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false, length = 50)
    private String category; // e.g. IT, Languages, Arts, Business

    @Column(name = "skill_level", length = 50)
    private String skillLevel; // Beginner, Intermediate, Advanced, Expert

    @Column(name = "availability_status", length = 50)
    private String availabilityStatus = "Available"; // Available, Unavailable

    @Column(name = "rating")
    private Double rating = 5.0;

    @Column(name = "completed_exchanges")
    private Integer completedExchanges = 0;

    @Column(nullable = false, length = 50)
    private String status = "PENDING"; // PENDING, APPROVED, REJECTED

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id")
    private User user; // The user offering this skill
}