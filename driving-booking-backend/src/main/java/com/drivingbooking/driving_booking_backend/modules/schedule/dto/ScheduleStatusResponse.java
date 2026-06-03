package com.drivingbooking.driving_booking_backend.modules.schedule.dto;

import java.time.LocalDateTime;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class ScheduleStatusResponse {
    private Long id;
    private Integer scheduleStatus;
    private LocalDateTime updatedAt;
}
