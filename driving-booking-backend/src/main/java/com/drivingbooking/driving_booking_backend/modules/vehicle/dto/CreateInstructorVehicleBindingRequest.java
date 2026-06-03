package com.drivingbooking.driving_booking_backend.modules.vehicle.dto;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;
import lombok.Data;

@Data
public class CreateInstructorVehicleBindingRequest {
    @NotNull
    private Long instructorId;

    @NotNull
    private Long vehicleId;

    @NotNull
    private LocalDateTime bindStartDate;

    private LocalDateTime bindEndDate;
    private Integer isPrimary;
    private Integer status;
}
