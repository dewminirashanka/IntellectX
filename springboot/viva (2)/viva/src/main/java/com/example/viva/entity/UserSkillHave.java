package com.example.viva.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "user_skills_have")
@Data
@NoArgsConstructor
public class UserSkillHave {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "skill_id", nullable = false)
    private Skill skill;

    @Column(name = "expertise_level", nullable = false, length = 20)
    private String expertiseLevel; // Beginner, Intermediate, Expert

    @Column(name = "years_of_experience")
    private int yearsOfExperience;
}