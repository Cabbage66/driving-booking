package com.drivingbooking.driving_booking_backend.modules.learning.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UpdateLearningProgressRequest {
    @NotNull
    @Min(0)
    @Max(2)
    private Integer studyStatus;

    @NotNull
    @Min(0)
    @Max(100)
    private Integer progressPercent;

    @NotNull
    @Min(0)
    private Integer studyDurationSeconds;
}
