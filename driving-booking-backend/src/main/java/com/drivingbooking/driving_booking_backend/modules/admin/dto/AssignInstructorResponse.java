package com.drivingbooking.driving_booking_backend.modules.admin.dto;

import java.time.LocalDateTime;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AssignInstructorResponse {
    private Long studentId;
    private Long instructorId;
    private LocalDateTime assignedAt;
}
