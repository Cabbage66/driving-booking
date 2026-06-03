package com.drivingbooking.driving_booking_backend.infra.persistence.entity;

import java.math.BigDecimal;
import lombok.Data;

@Data
public class DashboardVehicleUsageRow {
    private Long vehicleId;
    private String plateNo;
    private BigDecimal totalHours;
    private String peakSlots;
}
