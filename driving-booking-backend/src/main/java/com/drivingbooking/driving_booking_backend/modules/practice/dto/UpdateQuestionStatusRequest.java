package com.drivingbooking.driving_booking_backend.modules.practice.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UpdateQuestionStatusRequest {
    @NotNull
    @Min(0)
    @Max(1)
    private Integer status;
}
