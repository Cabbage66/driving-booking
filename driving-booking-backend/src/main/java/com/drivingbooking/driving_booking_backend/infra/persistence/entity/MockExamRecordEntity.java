package com.drivingbooking.driving_booking_backend.infra.persistence.entity;

import java.time.LocalDateTime;
import lombok.Data;

@Data
public class MockExamRecordEntity {
    private Long id;
    private Long studentId;
    private Integer subjectType;
    private LocalDateTime startTime;
    private LocalDateTime submitTime;
    private Integer durationSeconds;
    private Integer totalScore;
    private Integer obtainedScore;
    private Integer isPassed;
    private Integer examStatus;
    private Integer questionCount;
    private String questionsJson;
    private String answersJson;
    private String wrongQuestionsJson;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
