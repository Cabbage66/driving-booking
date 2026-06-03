package com.drivingbooking.driving_booking_backend.modules.admin.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AssignInstructorRequest {
    @NotNull
    private Long instructorId;
    private String remark;
}
