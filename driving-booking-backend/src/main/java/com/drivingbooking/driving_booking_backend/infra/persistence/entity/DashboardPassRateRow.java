package com.drivingbooking.driving_booking_backend.infra.persistence.entity;

import java.math.BigDecimal;
import lombok.Data;

@Data
public class DashboardPassRateRow {
    private Integer subjectType;
    private Integer passCount;
    private Integer totalCount;
    private BigDecimal passRate;
}
