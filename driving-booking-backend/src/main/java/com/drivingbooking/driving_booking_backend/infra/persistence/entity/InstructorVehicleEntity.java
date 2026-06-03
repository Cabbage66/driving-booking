package com.drivingbooking.driving_booking_backend.infra.persistence.entity;

import java.time.LocalDateTime;
import lombok.Data;

@Data
public class InstructorVehicleEntity {
    private Long id;
    private Long instructorId;
    private Long vehicleId;
    private LocalDateTime bindStartDate;
    private LocalDateTime bindEndDate;
    private Integer isPrimary;
    private Integer status;
    private LocalDateTime createdAt;
}
