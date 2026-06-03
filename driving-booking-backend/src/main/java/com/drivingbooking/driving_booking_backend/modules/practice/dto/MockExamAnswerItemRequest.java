package com.drivingbooking.driving_booking_backend.modules.practice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class MockExamAnswerItemRequest {
    @NotNull
    private Long questionId;

    @NotBlank
    private String studentAnswer;

    @NotNull
    private Integer spendSeconds;
}
