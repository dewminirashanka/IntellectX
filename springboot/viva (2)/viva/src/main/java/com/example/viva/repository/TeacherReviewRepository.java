package com.example.viva.repository;

import com.example.viva.entity.TeacherReview;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TeacherReviewRepository extends JpaRepository<TeacherReview, Long> {
    List<TeacherReview> findByTeacherIdOrderByCreatedAtDesc(Long teacherId);
    Optional<TeacherReview> findBySessionId(Long sessionId);
}
