package com.drivingbooking.driving_booking_backend.modules.student.dto;

import com.drivingbooking.driving_booking_backend.modules.user.dto.UserInfoDto;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AdminStudentDetailDto {
    private UserInfoDto user;
    private StudentProfileDto profile;
    private TrainingProgressDto progress;
}
