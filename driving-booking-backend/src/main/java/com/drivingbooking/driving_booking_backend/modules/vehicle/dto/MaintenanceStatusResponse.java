package com.drivingbooking.driving_booking_backend.modules.vehicle.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class MaintenanceStatusResponse {
    private Long id;
    private Integer maintenanceStatus;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private BigDecimal costAmount;
}
