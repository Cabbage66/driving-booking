package com.drivingbooking.driving_booking_backend.modules.schedule.controller;

import com.drivingbooking.driving_booking_backend.common.api.ApiResponse;
import com.drivingbooking.driving_booking_backend.common.api.PageResponse;
import com.drivingbooking.driving_booking_backend.common.security.StudentEnrollmentGuard;
import com.drivingbooking.driving_booking_backend.common.util.RequestContext;
import com.drivingbooking.driving_booking_backend.common.util.SecurityUtil;
import com.drivingbooking.driving_booking_backend.modules.schedule.dto.CreateScheduleBatchRequest;
import com.drivingbooking.driving_booking_backend.modules.schedule.dto.CreateScheduleBatchResponse;
import com.drivingbooking.driving_booking_backend.modules.schedule.dto.ScheduleDto;
import com.drivingbooking.driving_booking_backend.modules.schedule.dto.ScheduleStatusResponse;
import com.drivingbooking.driving_booking_backend.modules.schedule.dto.UpdateScheduleRequest;
import com.drivingbooking.driving_booking_backend.modules.schedule.dto.UpdateScheduleStatusRequest;
import com.drivingbooking.driving_booking_backend.modules.schedule.service.ScheduleService;
import jakarta.validation.Valid;
import java.time.LocalDate;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ScheduleController {
    private final ScheduleService scheduleService;
    private final StudentEnrollmentGuard studentEnrollmentGuard;

    public ScheduleController(ScheduleService scheduleService, StudentEnrollmentGuard studentEnrollmentGuard) {
        this.scheduleService = scheduleService;
        this.studentEnrollmentGuard = studentEnrollmentGuard;
    }

    @PostMapping("/instructors/me/schedules/batch")
    public ApiResponse<CreateScheduleBatchResponse> createBatch(@Valid @RequestBody CreateScheduleBatchRequest request) {
        return ApiResponse.success(
                scheduleService.createBatch(SecurityUtil.currentUserId(), request),
                RequestContext.getRequestId());
    }

    @GetMapping("/instructors/me/schedules")
    public ApiResponse<PageResponse<ScheduleDto>> queryMySchedules(
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate dateFrom,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate dateTo,
            @RequestParam(required = false) Integer scheduleStatus,
            @RequestParam(required = false, defaultValue = "1") Integer pageNo,
            @RequestParam(required = false, defaultValue = "20") Integer pageSize) {
        return ApiResponse.success(
                scheduleService.queryMySchedules(
                        SecurityUtil.currentUserId(), dateFrom, dateTo, scheduleStatus, pageNo, pageSize),
                RequestContext.getRequestId());
    }

    @PutMapping("/instructors/me/schedules/{scheduleId}")
    public ApiResponse<ScheduleDto> updateSchedule(
            @PathVariable Long scheduleId,
            @Valid @RequestBody UpdateScheduleRequest request) {
        return ApiResponse.success(
                scheduleService.updateSchedule(SecurityUtil.currentUserId(), scheduleId, request),
                RequestContext.getRequestId());
    }

    @PatchMapping("/instructors/me/schedules/{scheduleId}/status")
    public ApiResponse<ScheduleStatusResponse> updateScheduleStatus(
            @PathVariable Long scheduleId,
            @Valid @RequestBody UpdateScheduleStatusRequest request) {
        return ApiResponse.success(
                scheduleService.updateScheduleStatus(SecurityUtil.currentUserId(), scheduleId, request.getScheduleStatus()),
                RequestContext.getRequestId());
    }

    @DeleteMapping("/instructors/me/schedules/{scheduleId}")
    public ApiResponse<Void> deleteSchedule(@PathVariable Long scheduleId) {
        scheduleService.deleteSchedule(SecurityUtil.currentUserId(), scheduleId);
        return ApiResponse.success(null, RequestContext.getRequestId());
    }

    @GetMapping("/schedules/available")
    public ApiResponse<PageResponse<ScheduleDto>> queryAvailableSchedules(
            @RequestParam Integer subjectType,
            @RequestParam(required = false) Long instructorId,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate dateFrom,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate dateTo,
            @RequestParam(required = false, defaultValue = "1") Integer pageNo,
            @RequestParam(required = false, defaultValue = "20") Integer pageSize) {
        studentEnrollmentGuard.assertApprovedForStudent();
        return ApiResponse.success(
                scheduleService.queryAvailableSchedules(
                        SecurityUtil.currentUserId(), subjectType, instructorId, dateFrom, dateTo, pageNo, pageSize),
                RequestContext.getRequestId());
    }
}
