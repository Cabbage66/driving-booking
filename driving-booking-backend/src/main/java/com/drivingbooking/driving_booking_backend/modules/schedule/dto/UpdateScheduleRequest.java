package com.drivingbooking.driving_booking_backend.modules.schedule.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.time.LocalDateTime;
import lombok.Data;

@Data
public class UpdateScheduleRequest {
    private Long vehicleId;
    private LocalDateTime startTime;
    private LocalDateTime endTime;

    @Min(1)
    private Integer maxStudentCount;

    @Min(0)
    @Max(1)
    private Integer autoConfirm;
}
