package com.drivingbooking.driving_booking_backend.modules.instructor.dto;

import com.drivingbooking.driving_booking_backend.modules.student.dto.StudentProfileDto;
import com.drivingbooking.driving_booking_backend.modules.student.dto.TrainingProgressDto;
import com.drivingbooking.driving_booking_backend.modules.user.dto.UserInfoDto;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class InstructorStudentItemDto {
    private UserInfoDto user;
    private StudentProfileDto profile;
    private TrainingProgressDto progress;
}
