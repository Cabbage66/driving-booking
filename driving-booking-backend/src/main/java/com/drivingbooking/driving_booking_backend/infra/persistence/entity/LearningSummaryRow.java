package com.drivingbooking.driving_booking_backend.infra.persistence.entity;

import java.math.BigDecimal;
import lombok.Data;

@Data
public class LearningSummaryRow {
    private Integer totalMaterials;
    private Integer completedMaterials;
    private Integer totalStudyDurationSeconds;
    private BigDecimal completionRate;
}
