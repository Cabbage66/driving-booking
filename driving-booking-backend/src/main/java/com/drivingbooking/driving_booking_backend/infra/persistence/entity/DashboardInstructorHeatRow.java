package com.drivingbooking.driving_booking_backend.infra.persistence.entity;

import java.math.BigDecimal;
import lombok.Data;

@Data
public class DashboardInstructorHeatRow {
    private Long instructorId;
    private String instructorName;
    private Integer appointmentCount;
    private Integer completionCount;
    private BigDecimal averageRating;
}
