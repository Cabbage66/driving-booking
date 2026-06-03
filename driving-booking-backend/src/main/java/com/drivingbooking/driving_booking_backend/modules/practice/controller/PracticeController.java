package com.drivingbooking.driving_booking_backend.modules.practice.controller;

import com.drivingbooking.driving_booking_backend.common.api.ApiResponse;
import com.drivingbooking.driving_booking_backend.common.api.PageResponse;
import com.drivingbooking.driving_booking_backend.common.security.StudentEnrollmentGuard;
import com.drivingbooking.driving_booking_backend.common.util.RequestContext;
import com.drivingbooking.driving_booking_backend.common.util.SecurityUtil;
import com.drivingbooking.driving_booking_backend.modules.practice.dto.CreateMockExamRequest;
import com.drivingbooking.driving_booking_backend.modules.practice.dto.CreateQuestionRequest;
import com.drivingbooking.driving_booking_backend.modules.practice.dto.ExamPassScoreDto;
import com.drivingbooking.driving_booking_backend.modules.practice.dto.MockExamDto;
import com.drivingbooking.driving_booking_backend.modules.practice.dto.MockExamSubmitResponse;
import com.drivingbooking.driving_booking_backend.modules.practice.dto.PracticeQuestionsResponse;
import com.drivingbooking.driving_booking_backend.modules.practice.dto.QuestionDto;
import com.drivingbooking.driving_booking_backend.modules.practice.dto.SubmitMockExamRequest;
import com.drivingbooking.driving_booking_backend.modules.practice.dto.SubmitPracticeRecordRequest;
import com.drivingbooking.driving_booking_backend.modules.practice.dto.SubmitPracticeRecordResponse;
import com.drivingbooking.driving_booking_backend.modules.practice.dto.UpdateExamPassScoreRequest;
import com.drivingbooking.driving_booking_backend.modules.practice.dto.UpdateQuestionRequest;
import com.drivingbooking.driving_booking_backend.modules.practice.dto.UpdateQuestionStatusRequest;
import com.drivingbooking.driving_booking_backend.modules.practice.service.PracticeService;
import jakarta.validation.Valid;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class PracticeController {
    private final PracticeService practiceService;
    private final StudentEnrollmentGuard studentEnrollmentGuard;

    public PracticeController(PracticeService practiceService, StudentEnrollmentGuard studentEnrollmentGuard) {
        this.practiceService = practiceService;
        this.studentEnrollmentGuard = studentEnrollmentGuard;
    }

    @GetMapping("/practice/questions")
    public ApiResponse<PracticeQuestionsResponse> practiceQuestions(
            @RequestParam Integer subjectType,
            @RequestParam Integer practiceMode,
            @RequestParam(required = false) Long chapterId,
            @RequestParam(required = false) Long lastQuestionId,
            @RequestParam(required = false) Integer pageSize) {
        studentEnrollmentGuard.assertApprovedForStudent();
        return ApiResponse.success(
                practiceService.practiceQuestions(
                        subjectType, practiceMode, chapterId, lastQuestionId, pageSize, SecurityUtil.currentUserId()),
                RequestContext.getRequestId());
    }

    @GetMapping("/practice/pass-score")
    public ApiResponse<ExamPassScoreDto> getExamPassScore() {
        studentEnrollmentGuard.assertApprovedForStudent();
        return ApiResponse.success(practiceService.getExamPassScore(), RequestContext.getRequestId());
    }

    @PostMapping("/practice/records")
    public ApiResponse<SubmitPracticeRecordResponse> submitPracticeRecord(
            @Valid @RequestBody SubmitPracticeRecordRequest request) {
        studentEnrollmentGuard.assertApprovedForStudent();
        return ApiResponse.success(
                practiceService.submitPracticeRecord(SecurityUtil.currentUserId(), request),
                RequestContext.getRequestId());
    }

    @GetMapping("/practice/wrong-questions")
    public ApiResponse<PageResponse<QuestionDto>> wrongQuestions(
            @RequestParam Integer subjectType,
            @RequestParam(required = false) Long chapterId,
            @RequestParam(required = false, defaultValue = "1") Integer pageNo,
            @RequestParam(required = false, defaultValue = "20") Integer pageSize) {
        studentEnrollmentGuard.assertApprovedForStudent();
        return ApiResponse.success(
                practiceService.wrongQuestions(SecurityUtil.currentUserId(), subjectType, chapterId, pageNo, pageSize),
                RequestContext.getRequestId());
    }

    @GetMapping("/admin/questions")
    public ApiResponse<PageResponse<QuestionDto>> queryAdminQuestions(
            @RequestParam(required = false) Integer subjectType,
            @RequestParam(required = false) Long chapterId,
            @RequestParam(required = false) Integer questionType,
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false, defaultValue = "1") Integer pageNo,
            @RequestParam(required = false, defaultValue = "20") Integer pageSize) {
        return ApiResponse.success(
                practiceService.queryAdminQuestions(subjectType, chapterId, questionType, status, keyword, pageNo, pageSize),
                RequestContext.getRequestId());
    }

    @PostMapping("/admin/questions")
    public ApiResponse<QuestionDto> createQuestion(@Valid @RequestBody CreateQuestionRequest request) {
        return ApiResponse.success(practiceService.createQuestion(request), RequestContext.getRequestId());
    }

    @PutMapping("/admin/questions/{id}")
    public ApiResponse<QuestionDto> updateQuestion(@PathVariable Long id, @Valid @RequestBody UpdateQuestionRequest request) {
        return ApiResponse.success(practiceService.updateQuestion(id, request), RequestContext.getRequestId());
    }

    @PatchMapping("/admin/questions/{id}/status")
    public ApiResponse<Map<String, Object>> updateQuestionStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateQuestionStatusRequest request) {
        return ApiResponse.success(practiceService.updateQuestionStatus(id, request.getStatus()), RequestContext.getRequestId());
    }

    @PutMapping("/admin/practice/pass-score")
    public ApiResponse<ExamPassScoreDto> updateExamPassScore(@Valid @RequestBody UpdateExamPassScoreRequest request) {
        return ApiResponse.success(practiceService.updateExamPassScore(request.getPassScore()), RequestContext.getRequestId());
    }

    @PostMapping("/mock-exams")
    public ApiResponse<MockExamDto> createMockExam(@Valid @RequestBody CreateMockExamRequest request) {
        studentEnrollmentGuard.assertApprovedForStudent();
        return ApiResponse.success(practiceService.createMockExam(SecurityUtil.currentUserId(), request), RequestContext.getRequestId());
    }

    @GetMapping("/mock-exams/{examId}")
    public ApiResponse<MockExamDto> getMockExam(@PathVariable Long examId) {
        studentEnrollmentGuard.assertApprovedForStudent();
        return ApiResponse.success(practiceService.getMockExam(SecurityUtil.currentUserId(), examId), RequestContext.getRequestId());
    }

    @PostMapping("/mock-exams/{examId}/submit")
    public ApiResponse<MockExamSubmitResponse> submitMockExam(
            @PathVariable Long examId,
            @Valid @RequestBody SubmitMockExamRequest request) {
        studentEnrollmentGuard.assertApprovedForStudent();
        return ApiResponse.success(
                practiceService.submitMockExam(SecurityUtil.currentUserId(), examId, request),
                RequestContext.getRequestId());
    }

    @GetMapping("/mock-exams/history")
    public ApiResponse<PageResponse<MockExamDto>> history(
            @RequestParam(required = false) Integer subjectType,
            @RequestParam(required = false, defaultValue = "1") Integer pageNo,
            @RequestParam(required = false, defaultValue = "20") Integer pageSize) {
        studentEnrollmentGuard.assertApprovedForStudent();
        return ApiResponse.success(
                practiceService.history(SecurityUtil.currentUserId(), subjectType, pageNo, pageSize),
                RequestContext.getRequestId());
    }
}
