package com.drivingbooking.driving_booking_backend.infra.persistence.entity;

import java.time.LocalDateTime;
import lombok.Data;

@Data
public class QuestionPracticeRecordEntity {
    private Long id;
    private Long studentId;
    private Long questionId;
    private Integer practiceMode;
    private String studentAnswer;
    private Integer isCorrect;
    private Integer spendSeconds;
    private LocalDateTime answerTime;
    private LocalDateTime createdAt;
}
