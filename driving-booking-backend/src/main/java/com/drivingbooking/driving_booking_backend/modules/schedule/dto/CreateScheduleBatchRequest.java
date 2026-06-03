package com.drivingbooking.driving_booking_backend.modules.schedule.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;
import lombok.Data;

@Data
public class CreateScheduleBatchRequest {
    @Valid
    @NotEmpty
    private List<CreateScheduleItemRequest> items;
}
