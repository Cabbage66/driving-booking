package com.drivingbooking.driving_booking_backend.modules.practice.dto;

import java.time.LocalDateTime;
import java.util.List;
import lombok.Data;

@Data
public class MockExamDto {
    private Long examId;
    private Integer subjectType;
    private LocalDateTime startTime;
    private LocalDateTime submitTime;
    private Integer durationSeconds;
    private Integer totalScore;
    private Integer obtainedScore;
    private Integer isPassed;
    private Integer examStatus;
    private List<QuestionDto> questions;
}
