package com.drivingbooking.driving_booking_backend.modules.learning.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class LearningMaterialDetailDto {
    private LearningMaterialDto material;
    private LearningProgressDto record;
}
