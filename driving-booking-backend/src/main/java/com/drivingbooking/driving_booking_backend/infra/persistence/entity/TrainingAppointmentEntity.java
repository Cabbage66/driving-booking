package com.drivingbooking.driving_booking_backend.infra.persistence.entity;

import java.time.LocalDate;
import java.time.LocalDateTime;
import lombok.Data;

@Data
public class TrainingAppointmentEntity {
    private Long id;
    private String appointmentNo;
    private Long studentId;
    private Long instructorId;
    private Long vehicleId;
    private Long scheduleId;
    private Integer subjectType;
    private LocalDate appointmentDate;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Integer status;
    private Integer confirmType;
    private LocalDateTime confirmTime;
    private LocalDateTime cancelTime;
    private Integer cancelBy;
    private String cancelReason;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
