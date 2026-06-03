package com.drivingbooking.driving_booking_backend.modules.appointment.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateAppointmentRequest {
    @NotNull
    private Long scheduleId;
    private String remark;
}
