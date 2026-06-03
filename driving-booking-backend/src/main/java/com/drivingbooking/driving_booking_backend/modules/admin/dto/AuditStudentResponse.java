package com.drivingbooking.driving_booking_backend.modules.admin.dto;

import java.time.LocalDateTime;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AuditStudentResponse {
    private Long studentId;
    private Integer enrollmentStatus;
    private String remark;
    private LocalDateTime auditedAt;
}
