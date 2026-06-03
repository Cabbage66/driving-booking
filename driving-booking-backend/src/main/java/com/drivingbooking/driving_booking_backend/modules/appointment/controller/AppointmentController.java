package com.drivingbooking.driving_booking_backend.modules.appointment.controller;

import com.drivingbooking.driving_booking_backend.common.api.ApiResponse;
import com.drivingbooking.driving_booking_backend.common.api.PageResponse;
import com.drivingbooking.driving_booking_backend.common.security.StudentEnrollmentGuard;
import com.drivingbooking.driving_booking_backend.common.util.RequestContext;
import com.drivingbooking.driving_booking_backend.common.util.SecurityUtil;
import com.drivingbooking.driving_booking_backend.modules.appointment.dto.AppointmentActionResponse;
import com.drivingbooking.driving_booking_backend.modules.appointment.dto.AppointmentDto;
import com.drivingbooking.driving_booking_backend.modules.appointment.dto.ApproveAppointmentRequest;
import com.drivingbooking.driving_booking_backend.modules.appointment.dto.CancelAppointmentRequest;
import com.drivingbooking.driving_booking_backend.modules.appointment.dto.CreateAppointmentRequest;
import com.drivingbooking.driving_booking_backend.modules.appointment.dto.RejectAppointmentRequest;
import com.drivingbooking.driving_booking_backend.modules.appointment.service.AppointmentService;
import jakarta.validation.Valid;
import java.time.LocalDate;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class AppointmentController {
    private final AppointmentService appointmentService;
    private final StudentEnrollmentGuard studentEnrollmentGuard;

    public AppointmentController(AppointmentService appointmentService, StudentEnrollmentGuard studentEnrollmentGuard) {
        this.appointmentService = appointmentService;
        this.studentEnrollmentGuard = studentEnrollmentGuard;
    }

    @PostMapping("/appointments")
    public ApiResponse<AppointmentDto> createAppointment(@Valid @RequestBody CreateAppointmentRequest request) {
        studentEnrollmentGuard.assertApprovedForStudent();
        return ApiResponse.success(
                appointmentService.createAppointment(SecurityUtil.currentUserId(), request),
                RequestContext.getRequestId());
    }

    @GetMapping("/appointments/my")
    public ApiResponse<PageResponse<AppointmentDto>> queryMyAppointments(
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate dateFrom,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate dateTo,
            @RequestParam(required = false, defaultValue = "1") Integer pageNo,
            @RequestParam(required = false, defaultValue = "20") Integer pageSize) {
        studentEnrollmentGuard.assertApprovedForStudent();
        return ApiResponse.success(
                appointmentService.queryMyAppointments(
                        SecurityUtil.currentUserId(), status, dateFrom, dateTo, pageNo, pageSize),
                RequestContext.getRequestId());
    }

    @GetMapping("/instructors/me/appointments")
    public ApiResponse<PageResponse<AppointmentDto>> queryInstructorAppointments(
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate dateFrom,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate dateTo,
            @RequestParam(required = false, defaultValue = "1") Integer pageNo,
            @RequestParam(required = false, defaultValue = "20") Integer pageSize) {
        return ApiResponse.success(
                appointmentService.queryInstructorAppointments(
                        SecurityUtil.currentUserId(), status, dateFrom, dateTo, pageNo, pageSize),
                RequestContext.getRequestId());
    }

    @PostMapping("/instructors/me/appointments/{appointmentId}/approve")
    public ApiResponse<AppointmentActionResponse> approve(
            @PathVariable Long appointmentId,
            @Valid @RequestBody(required = false) ApproveAppointmentRequest request) {
        String remark = request == null ? null : request.getRemark();
        return ApiResponse.success(
                appointmentService.approveAppointment(SecurityUtil.currentUserId(), appointmentId, remark),
                RequestContext.getRequestId());
    }

    @PostMapping("/instructors/me/appointments/{appointmentId}/reject")
    public ApiResponse<AppointmentActionResponse> reject(
            @PathVariable Long appointmentId,
            @Valid @RequestBody RejectAppointmentRequest request) {
        return ApiResponse.success(
                appointmentService.rejectAppointment(SecurityUtil.currentUserId(), appointmentId, request.getReason()),
                RequestContext.getRequestId());
    }

    @PostMapping("/appointments/{appointmentId}/cancel")
    public ApiResponse<AppointmentActionResponse> cancel(
            @PathVariable Long appointmentId,
            @Valid @RequestBody CancelAppointmentRequest request) {
        studentEnrollmentGuard.assertApprovedForStudent();
        return ApiResponse.success(
                appointmentService.cancelAppointment(
                        SecurityUtil.currentUserId(),
                        SecurityUtil.currentRoleType(),
                        appointmentId,
                        request.getReason()),
                RequestContext.getRequestId());
    }

    @PostMapping("/admin/appointments/{appointmentId}/force-cancel")
    public ApiResponse<AppointmentActionResponse> forceCancel(
            @PathVariable Long appointmentId,
            @Valid @RequestBody CancelAppointmentRequest request) {
        return ApiResponse.success(
                appointmentService.forceCancelByAdmin(SecurityUtil.currentUserId(), appointmentId, request.getReason()),
                RequestContext.getRequestId());
    }
}
