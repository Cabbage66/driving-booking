package com.drivingbooking.driving_booking_backend.modules.admin.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UpdateUserStatusRequest {
    @NotNull
    @Min(0)
    @Max(2)
    private Integer status;

    private String reason;
}
