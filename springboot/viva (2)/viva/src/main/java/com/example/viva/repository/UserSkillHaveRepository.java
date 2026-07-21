package com.example.viva.repository;

import com.example.viva.entity.UserSkillHave;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface UserSkillHaveRepository extends JpaRepository<UserSkillHave, Long> {
    List<UserSkillHave> findByUserId(Long userId);
}