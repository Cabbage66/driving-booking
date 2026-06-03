package com.drivingbooking.driving_booking_backend.modules.schedule.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UpdateScheduleStatusRequest {
    @NotNull
    @Min(1)
    @Max(3)
    private Integer scheduleStatus;
}
