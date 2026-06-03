package com.drivingbooking.driving_booking_backend.modules.vehicle.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import lombok.Data;

@Data
public class CreateVehicleMaintenanceRequest {
    @NotNull
    private Long vehicleId;

    @NotBlank
    private String faultDesc;

    @NotNull
    private LocalDateTime startTime;

    private BigDecimal costAmount;
    private String remark;
}
