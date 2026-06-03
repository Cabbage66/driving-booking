package com.drivingbooking.driving_booking_backend.infra.persistence.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import lombok.Data;

@Data
public class StudentTrainingProgressEntity {
    private Long id;
    private Long studentId;
    private Integer subjectOneStatus;
    private Integer subjectTwoStatus;
    private Integer subjectThreeStatus;
    private Integer subjectFourStatus;
    private BigDecimal subjectTwoHours;
    private BigDecimal subjectThreeHours;
    private BigDecimal totalTrainingHours;
    private LocalDateTime lastTrainingTime;
    private LocalDateTime updatedAt;
}
