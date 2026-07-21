package com.example.viva.controller;

import com.example.viva.dto.TeacherReviewDto;
import com.example.viva.service.TeacherReviewService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/reviews")
public class TeacherReviewController {

    @Autowired
    private TeacherReviewService reviewService;

    @PostMapping
    public ResponseEntity<TeacherReviewDto> createReview(@RequestBody Map<String, Object> request) {
        try {
            Long sessionId = request.containsKey("sessionId") && request.get("sessionId") != null
                    ? Long.valueOf(request.get("sessionId").toString()) : null;
            Long teacherId = Long.valueOf(request.get("teacherId").toString());
            Long studentId = Long.valueOf(request.get("studentId").toString());
            int rating = request.containsKey("rating") && request.get("rating") != null 
                    ? Integer.parseInt(request.get("rating").toString()) : 5;
            
            String reviewText = "";
            if (request.containsKey("reviewText") && request.get("reviewText") != null) {
                reviewText = request.get("reviewText").toString();
            }

            TeacherReviewDto review = reviewService.createReview(sessionId, teacherId, studentId, rating, reviewText);
            return new ResponseEntity<>(review, HttpStatus.CREATED);
        } catch (Exception e) {
            e.printStackTrace();
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }
    }

    @GetMapping("/teacher/{teacherId}")
    public ResponseEntity<List<TeacherReviewDto>> getReviewsForTeacher(@PathVariable Long teacherId) {
        return ResponseEntity.ok(reviewService.getReviewsForTeacher(teacherId));
    }

    @GetMapping("/session/{sessionId}/check")
    public ResponseEntity<Map<String, Boolean>> checkSessionReview(@PathVariable Long sessionId) {
        boolean exists = reviewService.hasReviewForSession(sessionId);
        return ResponseEntity.ok(Map.of("hasReview", exists));
    }
}
