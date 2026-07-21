package com.example.viva.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
public class TeacherReviewDto {
    private Long id;
    private Long sessionId;
    private Long teacherId;
    private String teacherName;
    private Long studentId;
    private String studentName;
    private String studentProfilePic;
    private int rating;
    private String reviewText;
    private LocalDateTime createdAt;
}
