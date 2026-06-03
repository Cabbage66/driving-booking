package com.drivingbooking.driving_booking_backend.infra.persistence.entity;

import java.time.LocalDateTime;
import lombok.Data;

@Data
public class LearningCategoryEntity {
    private Long id;
    private Integer subjectType;
    private Long parentId;
    private String categoryName;
    private Integer sortNo;
    private Integer status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
