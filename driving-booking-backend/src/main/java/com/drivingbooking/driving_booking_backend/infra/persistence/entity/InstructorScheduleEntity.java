package com.drivingbooking.driving_booking_backend.infra.persistence.entity;

import java.time.LocalDate;
import java.time.LocalDateTime;
import lombok.Data;

@Data
public class InstructorScheduleEntity {
    private Long id;
    private Long instructorId;
    private Long vehicleId;
    private Integer subjectType;
    private LocalDate scheduleDate;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Integer maxStudentCount;
    private Integer reservedCount;
    private Integer scheduleStatus;
    private Integer autoConfirm;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
