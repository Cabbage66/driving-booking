package com.drivingbooking.driving_booking_backend.modules.learning.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateLearningCategoryRequest {
    @NotNull
    @Min(1)
    @Max(4)
    private Integer subjectType;

    private Long parentId;

    @NotBlank
    private String categoryName;

    private Integer sortNo;
    private Integer status;
}
