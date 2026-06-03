package com.drivingbooking.driving_booking_backend.modules.vehicle.dto;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;
import lombok.Data;

@Data
public class StartVehicleMaintenanceRequest {
    @NotNull
    private LocalDateTime startTime;
    private String remark;
}
