package com.drivingbooking.driving_booking_backend.modules.practice.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateMockExamRequest {
    @NotNull
    @Min(1)
    @Max(4)
    private Integer subjectType;

    private Integer questionCount;
    private Integer durationSeconds;
}
