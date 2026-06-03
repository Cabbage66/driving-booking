package com.drivingbooking.driving_booking_backend.modules.appointment.dto;

import java.time.LocalDateTime;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AppointmentActionResponse {
    private Long appointmentId;
    private Integer status;
    private String reason;
    private Integer cancelBy;
    private LocalDateTime confirmTime;
    private LocalDateTime cancelTime;
    private LocalDateTime actionTime;
}
