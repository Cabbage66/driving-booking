package com.drivingbooking.driving_booking_backend.infra.persistence.entity;

import java.time.LocalDateTime;
import lombok.Data;

@Data
public class LearningMaterialWithRecordRow {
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

    private Long recordId;
    private Integer studyStatus;
    private Integer progressPercent;
    private Integer studyDurationSeconds;
    private LocalDateTime lastStudyTime;
}
