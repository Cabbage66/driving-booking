package com.drivingbooking.driving_booking_backend.infra.persistence.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import lombok.Data;

@Data
public class TrainingSessionViewRow {
    private Long id;
    private Long appointmentId;
    private Long studentId;
    private String studentName;
    private Long instructorId;
    private Long vehicleId;
    private Integer subjectType;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Integer durationMinutes;
    private String performanceComment;
    private String deductionItems;
    private Integer masteryLevel;
    private BigDecimal addedHours;
    private LocalDateTime createdAt;
}
