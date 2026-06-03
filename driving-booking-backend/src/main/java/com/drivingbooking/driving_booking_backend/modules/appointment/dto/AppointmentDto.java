package com.drivingbooking.driving_booking_backend.modules.appointment.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import lombok.Data;

@Data
public class AppointmentDto {
    private Long id;
    private String appointmentNo;
    private Long studentId;
    private String studentName;
    private Long instructorId;
    private String instructorName;
    private Long vehicleId;
    private String plateNo;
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
}
