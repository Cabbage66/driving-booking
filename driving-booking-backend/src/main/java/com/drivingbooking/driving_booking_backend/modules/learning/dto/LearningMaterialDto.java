package com.drivingbooking.driving_booking_backend.modules.learning.dto;

import lombok.Data;

@Data
public class LearningMaterialDto {
    private Long id;
    private Long categoryId;
    private String title;
    private Integer materialType;
    private String coverUrl;
    private String contentText;
    private String videoUrl;
    private Integer durationSeconds;
    private Integer subjectType;
    private Integer status;
}
