package com.drivingbooking.driving_booking_backend.modules.student.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class StudentProfileWithProgressDto {
    private StudentProfileDto studentProfile;
    private TrainingProgressDto progress;
}
