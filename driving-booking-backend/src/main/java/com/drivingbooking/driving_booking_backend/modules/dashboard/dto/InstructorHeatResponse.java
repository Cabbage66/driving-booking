package com.drivingbooking.driving_booking_backend.modules.dashboard.dto;

import java.util.List;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class InstructorHeatResponse {
    private List<DashboardInstructorHeatDto> rank;
}
