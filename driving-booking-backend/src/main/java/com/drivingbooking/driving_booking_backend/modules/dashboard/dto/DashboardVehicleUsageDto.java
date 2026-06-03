package com.drivingbooking.driving_booking_backend.modules.dashboard.dto;

import java.math.BigDecimal;
import java.util.List;
import lombok.Data;

@Data
public class DashboardVehicleUsageDto {
    private Long vehicleId;
    private String plateNo;
    private BigDecimal totalHours;
    private List<String> peakSlots;
}
