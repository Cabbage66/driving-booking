package com.drivingbooking.driving_booking_backend.modules.vehicle.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import lombok.Data;

@Data
public class VehicleMaintenanceDto {
    private Long id;
    private Long vehicleId;
    private String plateNo;
    private String faultDesc;
    private Integer maintenanceStatus;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private BigDecimal costAmount;
    private Long operatorId;
    private String operatorName;
    private String remark;
}
