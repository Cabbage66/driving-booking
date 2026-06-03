package com.drivingbooking.driving_booking_backend.modules.vehicle.dto;

import java.time.LocalDateTime;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class InstructorVehicleBindingStatusResponse {
    private Long id;
    private Integer status;
    private LocalDateTime bindEndDate;
}
