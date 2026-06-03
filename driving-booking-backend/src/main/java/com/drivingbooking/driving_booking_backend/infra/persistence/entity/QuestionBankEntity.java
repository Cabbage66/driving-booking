package com.drivingbooking.driving_booking_backend.infra.persistence.entity;

import java.time.LocalDateTime;
import lombok.Data;

@Data
public class QuestionBankEntity {
    private Long id;
    private Integer questionType;
    private Integer subjectType;
    private Long chapterId;
    private Integer difficultyLevel;
    private String content;
    private String optionA;
    private String optionB;
    private String optionC;
    private String optionD;
    private String correctAnswer;
    private String explanation;
    private String imageUrl;
    private Integer status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
