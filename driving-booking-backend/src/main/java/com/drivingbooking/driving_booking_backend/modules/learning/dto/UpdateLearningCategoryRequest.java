package com.drivingbooking.driving_booking_backend.modules.learning.dto;

import lombok.Data;

@Data
public class UpdateLearningCategoryRequest {
    private String categoryName;
    private Integer sortNo;
    private Integer status;
}
