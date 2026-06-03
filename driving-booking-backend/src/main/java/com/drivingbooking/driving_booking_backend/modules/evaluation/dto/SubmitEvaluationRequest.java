package com.drivingbooking.driving_booking_backend.modules.evaluation.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class SubmitEvaluationRequest {
    @NotNull
    private Long appointmentId;

    @NotNull
    @Min(1)
    @Max(5)
    private Integer teachingRating;

    @NotNull
    @Min(1)
    @Max(5)
    private Integer vehicleRating;

    @NotNull
    @Min(1)
    @Max(5)
    private Integer serviceRating;

    private String content;

    @Min(0)
    @Max(1)
    private Integer isAnonymous;
}
