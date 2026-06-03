package com.drivingbooking.driving_booking_backend.modules.dashboard.dto;

import java.math.BigDecimal;
import lombok.Data;

@Data
public class DashboardSubjectPassRateDto {
    private Integer subjectType;
    private Integer passCount;
    private Integer totalCount;
    private BigDecimal passRate;
}
