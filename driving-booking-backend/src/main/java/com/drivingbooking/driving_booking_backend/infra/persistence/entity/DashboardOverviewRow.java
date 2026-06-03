package com.drivingbooking.driving_booking_backend.infra.persistence.entity;

import java.math.BigDecimal;
import lombok.Data;

@Data
public class DashboardOverviewRow {
    private Integer newStudentCount;
    private Integer activeStudentCount;
    private Integer todayAppointments;
    private Integer completedAppointments;
    private BigDecimal passRate;
}
