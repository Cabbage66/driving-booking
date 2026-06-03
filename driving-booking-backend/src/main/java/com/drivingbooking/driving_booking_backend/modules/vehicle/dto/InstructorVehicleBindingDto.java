package com.drivingbooking.driving_booking_backend.modules.vehicle.dto;

import java.time.LocalDateTime;
import lombok.Data;

@Data
public class InstructorVehicleBindingDto {
    private Long id;
    private Long instructorId;
    private Long vehicleId;
    private LocalDateTime bindStartDate;
    private LocalDateTime bindEndDate;
    private Integer isPrimary;
    private Integer status;
    private String instructorName;
    private String plateNo;
}
