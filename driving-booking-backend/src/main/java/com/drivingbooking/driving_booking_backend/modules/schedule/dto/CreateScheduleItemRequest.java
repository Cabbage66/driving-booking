package com.drivingbooking.driving_booking_backend.modules.schedule.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.time.LocalDateTime;
import lombok.Data;

@Data
public class CreateScheduleItemRequest {
    @NotNull
    private Long vehicleId;

    @NotNull
    @Min(2)
    @Max(3)
    private Integer subjectType;

    @NotNull
    private LocalDate scheduleDate;

    @NotNull
    private LocalDateTime startTime;

    @NotNull
    private LocalDateTime endTime;

    @NotNull
    @Min(1)
    private Integer maxStudentCount;

    @NotNull
    @Min(0)
    @Max(1)
    private Integer autoConfirm;
}
