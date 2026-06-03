package com.drivingbooking.driving_booking_backend.modules.schedule.dto;

import java.util.List;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class CreateScheduleBatchResponse {
    private Integer createdCount;
    private List<ScheduleDto> schedules;
}
