package com.drivingbooking.driving_booking_backend.modules.instructor.dto;

import com.drivingbooking.driving_booking_backend.modules.user.dto.UserInfoDto;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class InstructorListItemDto {
    private InstructorProfileDto instructor;
    private UserInfoDto user;
    private VehicleDto primaryVehicle;
}
