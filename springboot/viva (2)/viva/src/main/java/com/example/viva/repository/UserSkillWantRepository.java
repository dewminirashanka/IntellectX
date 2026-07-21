package com.example.viva.repository;

import com.example.viva.entity.UserSkillWant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface UserSkillWantRepository extends JpaRepository<UserSkillWant, Long> {
    List<UserSkillWant> findByUserId(Long userId);
}