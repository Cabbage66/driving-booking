package com.drivingbooking.driving_booking_backend.modules.learning.dto;

import java.time.LocalDateTime;
import lombok.Data;

@Data
public class LearningProgressDto {
    private Long materialId;
    private Integer studyStatus;
    private Integer progressPercent;
    private Integer studyDurationSeconds;
    private LocalDateTime lastStudyTime;
}
