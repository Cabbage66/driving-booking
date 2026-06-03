package com.drivingbooking.driving_booking_backend.modules.student.controller;

import com.drivingbooking.driving_booking_backend.common.api.ApiResponse;
import com.drivingbooking.driving_booking_backend.common.api.PageResponse;
import com.drivingbooking.driving_booking_backend.common.util.RequestContext;
import com.drivingbooking.driving_booking_backend.common.util.SecurityUtil;
import com.drivingbooking.driving_booking_backend.modules.admin.dto.AssignInstructorRequest;
import com.drivingbooking.driving_booking_backend.modules.admin.dto.AssignInstructorResponse;
import com.drivingbooking.driving_booking_backend.modules.admin.dto.AuditStudentRequest;
import com.drivingbooking.driving_booking_backend.modules.admin.dto.AuditStudentResponse;
import com.drivingbooking.driving_booking_backend.modules.student.dto.AdminStudentDetailDto;
import com.drivingbooking.driving_booking_backend.modules.student.dto.AdminStudentItemDto;
import com.drivingbooking.driving_booking_backend.modules.student.dto.StudentProfileWithProgressDto;
import com.drivingbooking.driving_booking_backend.modules.student.service.StudentService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class StudentController {
    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @GetMapping("/students/me/profile")
    public ApiResponse<StudentProfileWithProgressDto> myProfile() {
        return ApiResponse.success(studentService.getMyProfile(SecurityUtil.currentUserId()), RequestContext.getRequestId());
    }

    @GetMapping("/admin/students")
    public ApiResponse<PageResponse<AdminStudentItemDto>> queryStudents(
            @RequestParam(required = false) Integer enrollmentStatus,
            @RequestParam(required = false) Integer learningStatus,
            @RequestParam(required = false) Integer currentSubject,
            @RequestParam(required = false) Long instructorId,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false, defaultValue = "1") Integer pageNo,
            @RequestParam(required = false, defaultValue = "20") Integer pageSize) {
        return ApiResponse.success(
                studentService.queryAdminStudents(enrollmentStatus, learningStatus, currentSubject, instructorId, keyword, pageNo, pageSize),
                RequestContext.getRequestId());
    }

    @GetMapping("/admin/students/{studentId}")
    public ApiResponse<AdminStudentDetailDto> getStudent(@PathVariable Long studentId) {
        return ApiResponse.success(studentService.getAdminStudentDetail(studentId), RequestContext.getRequestId());
    }

    @PostMapping("/admin/students/{studentId}/audit")
    public ApiResponse<AuditStudentResponse> auditStudent(
            @PathVariable Long studentId,
            @Valid @RequestBody AuditStudentRequest request) {
        return ApiResponse.success(
                studentService.auditStudent(studentId, request.getEnrollmentStatus(), request.getRemark()),
                RequestContext.getRequestId());
    }

    @PutMapping("/admin/students/{studentId}/assign-instructor")
    public ApiResponse<AssignInstructorResponse> assignInstructor(
            @PathVariable Long studentId,
            @Valid @RequestBody AssignInstructorRequest request) {
        return ApiResponse.success(
                studentService.assignInstructor(studentId, request.getInstructorId(), request.getRemark()),
                RequestContext.getRequestId());
    }
}
