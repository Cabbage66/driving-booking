package com.drivingbooking.driving_booking_backend.modules.vehicle.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UpdateVehicleStatusRequest {
    @NotNull
    private Integer status;
    private String reason;
}
