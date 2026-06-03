package com.drivingbooking.driving_booking_backend.modules.training.dto;

import com.drivingbooking.driving_booking_backend.modules.student.dto.TrainingProgressDto;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class CreateTrainingSessionResponse {
    private TrainingSessionDto session;
    private Integer appointmentStatus;
    private TrainingProgressDto progress;
}
