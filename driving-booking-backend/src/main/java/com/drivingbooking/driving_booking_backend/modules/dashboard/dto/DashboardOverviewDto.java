package com.drivingbooking.driving_booking_backend.modules.dashboard.dto;

import java.math.BigDecimal;
import lombok.Data;

@Data
public class DashboardOverviewDto {
    private Integer newStudentCount;
    private Integer activeStudentCount;
    private Integer todayAppointments;
    private Integer completedAppointments;
    private BigDecimal passRate;
}
