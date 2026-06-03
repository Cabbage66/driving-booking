package com.drivingbooking.driving_booking_backend.infra.persistence.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import lombok.Data;

@Data
public class VehicleMaintenanceEntity {
    private Long id;
    private Long vehicleId;
    private String faultDesc;
    private Integer maintenanceStatus;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private BigDecimal costAmount;
    private Long operatorId;
    private String remark;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
