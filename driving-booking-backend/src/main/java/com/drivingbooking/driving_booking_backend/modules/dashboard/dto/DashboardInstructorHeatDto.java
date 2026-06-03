package com.drivingbooking.driving_booking_backend.modules.dashboard.dto;

import java.math.BigDecimal;
import lombok.Data;

@Data
public class DashboardInstructorHeatDto {
    private Long instructorId;
    private String instructorName;
    private Integer appointmentCount;
    private Integer completionCount;
    private BigDecimal averageRating;
}
