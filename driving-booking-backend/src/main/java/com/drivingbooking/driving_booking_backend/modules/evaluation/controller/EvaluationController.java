package com.drivingbooking.driving_booking_backend.modules.evaluation.controller;

import com.drivingbooking.driving_booking_backend.common.api.ApiResponse;
import com.drivingbooking.driving_booking_backend.common.api.PageResponse;
import com.drivingbooking.driving_booking_backend.common.security.StudentEnrollmentGuard;
import com.drivingbooking.driving_booking_backend.common.util.RequestContext;
import com.drivingbooking.driving_booking_backend.common.util.SecurityUtil;
import com.drivingbooking.driving_booking_backend.modules.appointment.dto.AppointmentDto;
import com.drivingbooking.driving_booking_backend.modules.evaluation.dto.SubmitEvaluationRequest;
import com.drivingbooking.driving_booking_backend.modules.evaluation.dto.TrainingEvaluationDto;
import com.drivingbooking.driving_booking_backend.modules.evaluation.service.EvaluationService;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.time.LocalDateTime;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class EvaluationController {
    private final EvaluationService evaluationService;
    private final StudentEnrollmentGuard studentEnrollmentGuard;

    public EvaluationController(EvaluationService evaluationService, StudentEnrollmentGuard studentEnrollmentGuard) {
        this.evaluationService = evaluationService;
        this.studentEnrollmentGuard = studentEnrollmentGuard;
    }

    @GetMapping("/students/me/evaluations/pending")
    public ApiResponse<PageResponse<AppointmentDto>> pendingEvaluations(
            @RequestParam(required = false, defaultValue = "1") Integer pageNo,
            @RequestParam(required = false, defaultValue = "20") Integer pageSize) {
        studentEnrollmentGuard.assertApprovedForStudent();
        return ApiResponse.success(
                evaluationService.queryPendingEvaluations(SecurityUtil.currentUserId(), pageNo, pageSize),
                RequestContext.getRequestId());
    }

    @PostMapping("/evaluations")
    public ApiResponse<TrainingEvaluationDto> submitEvaluation(@Valid @RequestBody SubmitEvaluationRequest request) {
        studentEnrollmentGuard.assertApprovedForStudent();
        return ApiResponse.success(
                evaluationService.submitEvaluation(SecurityUtil.currentUserId(), request),
                RequestContext.getRequestId());
    }

    @GetMapping("/instructors/me/evaluations")
    public ApiResponse<PageResponse<TrainingEvaluationDto>> queryInstructorEvaluations(
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate dateFrom,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate dateTo,
            @RequestParam(required = false, defaultValue = "1") Integer pageNo,
            @RequestParam(required = false, defaultValue = "20") Integer pageSize) {
        LocalDateTime dateFromTime = dateFrom == null ? null : dateFrom.atStartOfDay();
        LocalDateTime dateToTime = dateTo == null ? null : dateTo.atTime(23, 59, 59);
        return ApiResponse.success(
                evaluationService.queryInstructorEvaluations(
                        SecurityUtil.currentUserId(), dateFromTime, dateToTime, pageNo, pageSize),
                RequestContext.getRequestId());
    }
}
