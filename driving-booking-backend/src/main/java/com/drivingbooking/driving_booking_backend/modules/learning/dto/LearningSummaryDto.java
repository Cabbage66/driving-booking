package com.drivingbooking.driving_booking_backend.modules.learning.dto;

import java.math.BigDecimal;
import lombok.Data;

@Data
public class LearningSummaryDto {
    private Integer totalMaterials;
    private Integer completedMaterials;
    private Integer totalStudyDurationSeconds;
    private BigDecimal completionRate;
}
