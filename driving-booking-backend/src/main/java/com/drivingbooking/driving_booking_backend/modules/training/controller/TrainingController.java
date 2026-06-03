package com.drivingbooking.driving_booking_backend.modules.training.controller;

import com.drivingbooking.driving_booking_backend.common.api.ApiResponse;
import com.drivingbooking.driving_booking_backend.common.api.PageResponse;
import com.drivingbooking.driving_booking_backend.common.security.StudentEnrollmentGuard;
import com.drivingbooking.driving_booking_backend.common.util.RequestContext;
import com.drivingbooking.driving_booking_backend.common.util.SecurityUtil;
import com.drivingbooking.driving_booking_backend.modules.student.dto.TrainingProgressDto;
import com.drivingbooking.driving_booking_backend.modules.training.dto.CreateTrainingSessionRequest;
import com.drivingbooking.driving_booking_backend.modules.training.dto.CreateTrainingSessionResponse;
import com.drivingbooking.driving_booking_backend.modules.training.dto.TrainingSessionDto;
import com.drivingbooking.driving_booking_backend.modules.training.service.TrainingService;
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
public class TrainingController {
    private final TrainingService trainingService;
    private final StudentEnrollmentGuard studentEnrollmentGuard;

    public TrainingController(TrainingService trainingService, StudentEnrollmentGuard studentEnrollmentGuard) {
        this.trainingService = trainingService;
        this.studentEnrollmentGuard = studentEnrollmentGuard;
    }

    @PostMapping("/instructors/me/training-sessions")
    public ApiResponse<CreateTrainingSessionResponse> submitTrainingSession(
            @Valid @RequestBody CreateTrainingSessionRequest request) {
        return ApiResponse.success(
                trainingService.submitTrainingSession(SecurityUtil.currentUserId(), request),
                RequestContext.getRequestId());
    }

    @GetMapping("/instructors/me/training-sessions")
    public ApiResponse<PageResponse<TrainingSessionDto>> queryTrainingSessions(
            @RequestParam(required = false) Long studentId,
            @RequestParam(required = false) Integer subjectType,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate dateFrom,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate dateTo,
            @RequestParam(required = false, defaultValue = "1") Integer pageNo,
            @RequestParam(required = false, defaultValue = "20") Integer pageSize) {
        LocalDateTime dateFromTime = dateFrom == null ? null : dateFrom.atStartOfDay();
        LocalDateTime dateToTime = dateTo == null ? null : dateTo.atTime(23, 59, 59);
        return ApiResponse.success(
                trainingService.queryInstructorSessions(
                        SecurityUtil.currentUserId(), studentId, subjectType, dateFromTime, dateToTime, pageNo, pageSize),
                RequestContext.getRequestId());
    }

    @GetMapping("/students/me/training-progress")
    public ApiResponse<TrainingProgressDto> myTrainingProgress() {
        studentEnrollmentGuard.assertApprovedForStudent();
        return ApiResponse.success(
                trainingService.getStudentTrainingProgress(SecurityUtil.currentUserId()),
                RequestContext.getRequestId());
    }
}
