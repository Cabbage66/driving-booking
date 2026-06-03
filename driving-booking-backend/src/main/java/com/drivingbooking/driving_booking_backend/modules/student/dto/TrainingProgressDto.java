package com.drivingbooking.driving_booking_backend.modules.student.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import lombok.Data;

@Data
public class TrainingProgressDto {
    private Long studentId;
    private Integer subjectOneStatus;
    private Integer subjectTwoStatus;
    private Integer subjectThreeStatus;
    private Integer subjectFourStatus;
    private BigDecimal subjectTwoHours;
    private BigDecimal subjectThreeHours;
    private BigDecimal totalTrainingHours;
    private LocalDateTime lastTrainingTime;
}
