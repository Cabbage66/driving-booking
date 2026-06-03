package com.drivingbooking.driving_booking_backend.modules.learning.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateLearningMaterialRequest {
    @NotNull
    private Long categoryId;

    @NotBlank
    private String title;

    @NotNull
    @Min(1)
    @Max(2)
    private Integer materialType;

    private String coverUrl;
    private String contentText;
    private String videoUrl;
    private Integer durationSeconds;

    @NotNull
    @Min(1)
    @Max(4)
    private Integer subjectType;

    private Integer status;
}
