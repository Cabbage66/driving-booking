package com.drivingbooking.driving_booking_backend.modules.appointment.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CancelAppointmentRequest {
    @NotBlank
    private String reason;
}
