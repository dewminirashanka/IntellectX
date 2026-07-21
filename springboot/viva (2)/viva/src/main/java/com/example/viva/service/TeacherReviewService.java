package com.example.viva.service;

import com.example.viva.dto.TeacherReviewDto;
import com.example.viva.entity.Session;
import com.example.viva.entity.TeacherReview;
import com.example.viva.entity.User;
import com.example.viva.repository.SessionRepository;
import com.example.viva.repository.TeacherReviewRepository;
import com.example.viva.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class TeacherReviewService {

    @Autowired
    private TeacherReviewRepository reviewRepository;

    @Autowired
    private SessionRepository sessionRepository;

    @Autowired
    private UserRepository userRepository;

    public TeacherReviewDto createReview(Long sessionId, Long teacherId, Long studentId, int rating, String reviewText) {
        Session session = null;
        if (sessionId != null) {
            session = sessionRepository.findById(sessionId).orElse(null);
        }

        User teacher = userRepository.findById(teacherId)
                .orElseThrow(() -> new RuntimeException("Teacher not found"));
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        // Update teacher rating if necessary (optional bonus step, but let's do simple average update if needed or leave to existing logic)

        TeacherReview review = new TeacherReview();
        review.setSession(session);
        review.setTeacher(teacher);
        review.setStudent(student);
        review.setRating(rating);
        review.setReviewText(reviewText);

        review = reviewRepository.save(review);
        return mapToDto(review);
    }

    public List<TeacherReviewDto> getReviewsForTeacher(Long teacherId) {
        return reviewRepository.findByTeacherIdOrderByCreatedAtDesc(teacherId)
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    public boolean hasReviewForSession(Long sessionId) {
        return reviewRepository.findBySessionId(sessionId).isPresent();
    }

    private TeacherReviewDto mapToDto(TeacherReview review) {
        TeacherReviewDto dto = new TeacherReviewDto();
        dto.setId(review.getId());
        dto.setSessionId(review.getSession() != null ? review.getSession().getId() : null);
        dto.setTeacherId(review.getTeacher().getId());
        dto.setTeacherName(review.getTeacher().getUsername());
        dto.setStudentId(review.getStudent().getId());
        dto.setStudentName(review.getStudent().getUsername());
        dto.setStudentProfilePic(review.getStudent().getProfileImageUrl());
        dto.setRating(review.getRating());
        dto.setReviewText(review.getReviewText());
        dto.setCreatedAt(review.getCreatedAt());
        return dto;
    }
}
