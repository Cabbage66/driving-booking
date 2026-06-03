package com.drivingbooking.driving_booking_backend.modules.practice.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UpdateExamPassScoreRequest {
    @NotNull
    @Min(1)
    @Max(100)
    private Integer passScore;
}
