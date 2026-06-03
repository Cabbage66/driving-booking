package com.drivingbooking.driving_booking_backend.infra.persistence.entity;

import java.time.LocalDateTime;
import lombok.Data;

@Data
public class LearningRecordEntity {
    private Long id;
    private Long studentId;
    private Long materialId;
    private Integer studyStatus;
    private Integer progressPercent;
    private Integer studyDurationSeconds;
    private LocalDateTime lastStudyTime;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
