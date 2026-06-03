package com.drivingbooking.driving_booking_backend.infra.persistence.entity;

import java.time.LocalDateTime;
import lombok.Data;

@Data
public class TrainingEvaluationViewRow {
    private Long id;
    private Long appointmentId;
    private Long studentId;
    private String studentName;
    private Long instructorId;
    private Long vehicleId;
    private Integer teachingRating;
    private Integer vehicleRating;
    private Integer serviceRating;
    private String content;
    private Integer isAnonymous;
    private LocalDateTime createdAt;
}
