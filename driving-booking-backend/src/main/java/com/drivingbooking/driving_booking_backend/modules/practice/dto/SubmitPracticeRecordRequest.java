package com.drivingbooking.driving_booking_backend.modules.practice.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class SubmitPracticeRecordRequest {
    @NotNull
    private Long questionId;

    @NotNull
    private Integer practiceMode;

    @NotBlank
    private String studentAnswer;

    @NotNull
    @Min(0)
    private Integer spendSeconds;
}
