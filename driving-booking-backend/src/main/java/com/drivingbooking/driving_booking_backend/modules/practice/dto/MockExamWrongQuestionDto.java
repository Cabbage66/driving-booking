package com.drivingbooking.driving_booking_backend.modules.practice.dto;

import lombok.Data;

@Data
public class MockExamWrongQuestionDto {
    private Long questionId;
    private String correctAnswer;
    private String studentAnswer;
    private String explanation;
}
