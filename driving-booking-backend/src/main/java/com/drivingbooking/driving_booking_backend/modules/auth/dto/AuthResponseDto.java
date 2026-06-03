package com.drivingbooking.driving_booking_backend.modules.auth.dto;

import com.drivingbooking.driving_booking_backend.modules.instructor.dto.InstructorProfileDto;
import com.drivingbooking.driving_booking_backend.modules.student.dto.StudentProfileDto;
import com.drivingbooking.driving_booking_backend.modules.user.dto.UserInfoDto;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AuthResponseDto {
    private String accessToken;
    private String refreshToken;
    private Long expiresIn;
    private UserInfoDto user;
    private StudentProfileDto studentProfile;
    private InstructorProfileDto instructorProfile;
}
