package com.drivingbooking.driving_booking_backend.modules.instructor.dto;

import com.drivingbooking.driving_booking_backend.modules.user.dto.UserInfoDto;
import java.util.List;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class InstructorDetailDto {
    private InstructorProfileDto instructor;
    private UserInfoDto user;
    private List<VehicleDto> vehicles;
    private List<Object> recentEvaluations;
}
