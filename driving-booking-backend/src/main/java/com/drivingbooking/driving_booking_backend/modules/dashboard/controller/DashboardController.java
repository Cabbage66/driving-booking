package com.drivingbooking.driving_booking_backend.modules.dashboard.controller;

import com.drivingbooking.driving_booking_backend.common.api.ApiResponse;
import com.drivingbooking.driving_booking_backend.common.util.RequestContext;
import com.drivingbooking.driving_booking_backend.modules.dashboard.dto.DashboardOverviewDto;
import com.drivingbooking.driving_booking_backend.modules.dashboard.dto.EnrollmentTrendResponse;
import com.drivingbooking.driving_booking_backend.modules.dashboard.dto.InstructorHeatResponse;
import com.drivingbooking.driving_booking_backend.modules.dashboard.dto.PassRateResponse;
import com.drivingbooking.driving_booking_backend.modules.dashboard.dto.VehicleUsageResponse;
import com.drivingbooking.driving_booking_backend.modules.dashboard.service.DashboardService;
import java.time.LocalDate;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class DashboardController {
    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/admin/dashboard/overview")
    public ApiResponse<DashboardOverviewDto> overview(
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate dateFrom,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate dateTo) {
        return ApiResponse.success(dashboardService.overview(dateFrom, dateTo), RequestContext.getRequestId());
    }

    @GetMapping("/admin/dashboard/enrollment-trend")
    public ApiResponse<EnrollmentTrendResponse> enrollmentTrend(
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate dateFrom,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate dateTo,
            @RequestParam String groupBy) {
        return ApiResponse.success(dashboardService.enrollmentTrend(dateFrom, dateTo, groupBy), RequestContext.getRequestId());
    }

    @GetMapping("/admin/dashboard/pass-rate")
    public ApiResponse<PassRateResponse> passRate(
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate dateFrom,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate dateTo) {
        return ApiResponse.success(dashboardService.passRate(dateFrom, dateTo), RequestContext.getRequestId());
    }

    @GetMapping("/admin/dashboard/instructor-heat")
    public ApiResponse<InstructorHeatResponse> instructorHeat(
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate dateFrom,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate dateTo,
            @RequestParam(required = false) Integer topN) {
        return ApiResponse.success(dashboardService.instructorHeat(dateFrom, dateTo, topN), RequestContext.getRequestId());
    }

    @GetMapping("/admin/dashboard/vehicle-usage")
    public ApiResponse<VehicleUsageResponse> vehicleUsage(
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate dateFrom,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate dateTo) {
        return ApiResponse.success(dashboardService.vehicleUsage(dateFrom, dateTo), RequestContext.getRequestId());
    }
}
