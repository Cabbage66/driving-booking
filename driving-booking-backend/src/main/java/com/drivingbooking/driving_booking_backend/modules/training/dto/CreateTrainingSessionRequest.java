package com.drivingbooking.driving_booking_backend.modules.training.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import lombok.Data;

@Data
public class CreateTrainingSessionRequest {
    @NotNull
    private Long appointmentId;

    @NotNull
    private LocalDateTime startTime;

    @NotNull
    private LocalDateTime endTime;

    @NotNull
    @Min(1)
    private Integer durationMinutes;

    private String performanceComment;
    private String deductionItems;

    @NotNull
    @Min(1)
    @Max(4)
    private Integer masteryLevel;

    @NotNull
    private BigDecimal addedHours;
}
