package com.drivingbooking.driving_booking_backend.modules.practice.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class SubmitPracticeRecordResponse {
    private Long recordId;
    private Integer isCorrect;
    private String correctAnswer;
    private String explanation;
}
