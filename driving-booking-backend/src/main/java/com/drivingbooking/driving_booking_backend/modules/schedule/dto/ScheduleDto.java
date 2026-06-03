package com.drivingbooking.driving_booking_backend.modules.schedule.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import lombok.Data;

@Data
public class ScheduleDto {
    private Long id;
    private Long instructorId;
    private String instructorName;
    private Long vehicleId;
    private String plateNo;
    private Integer subjectType;
    private LocalDate scheduleDate;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Integer maxStudentCount;
    private Integer reservedCount;
    private Integer scheduleStatus;
    private Integer autoConfirm;
}
