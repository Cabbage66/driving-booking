package com.drivingbooking.driving_booking_backend.modules.instructor.controller;

import com.drivingbooking.driving_booking_backend.common.api.ApiResponse;
import com.drivingbooking.driving_booking_backend.common.api.PageResponse;
import com.drivingbooking.driving_booking_backend.common.util.RequestContext;
import com.drivingbooking.driving_booking_backend.common.util.SecurityUtil;
import com.drivingbooking.driving_booking_backend.modules.admin.dto.CreateInstructorRequest;
import com.drivingbooking.driving_booking_backend.modules.admin.dto.UpdateInstructorRequest;
import com.drivingbooking.driving_booking_backend.modules.instructor.dto.InstructorDetailDto;
import com.drivingbooking.driving_booking_backend.modules.instructor.dto.InstructorListItemDto;
import com.drivingbooking.driving_booking_backend.modules.instructor.dto.InstructorStudentItemDto;
import com.drivingbooking.driving_booking_backend.modules.instructor.service.InstructorService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class InstructorController {
    private final InstructorService instructorService;

    public InstructorController(InstructorService instructorService) {
        this.instructorService = instructorService;
    }

    @GetMapping("/instructors")
    public ApiResponse<PageResponse<InstructorListItemDto>> queryInstructors(
            @RequestParam(required = false) Integer subjectType,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false, defaultValue = "1") Integer pageNo,
            @RequestParam(required = false, defaultValue = "20") Integer pageSize) {
        return ApiResponse.success(
                instructorService.queryInstructors(subjectType, keyword, pageNo, pageSize),
                RequestContext.getRequestId());
    }

    @GetMapping("/instructors/{instructorId}")
    public ApiResponse<InstructorDetailDto> getInstructor(@PathVariable Long instructorId) {
        return ApiResponse.success(instructorService.getInstructorDetail(instructorId), RequestContext.getRequestId());
    }

    @PostMapping("/admin/instructors")
    public ApiResponse<InstructorDetailDto> createInstructor(@Valid @RequestBody CreateInstructorRequest request) {
        return ApiResponse.success(instructorService.createInstructor(request), RequestContext.getRequestId());
    }

    @PutMapping("/admin/instructors/{instructorId}")
    public ApiResponse<InstructorDetailDto> updateInstructor(
            @PathVariable Long instructorId,
            @Valid @RequestBody UpdateInstructorRequest request) {
        return ApiResponse.success(instructorService.updateInstructor(instructorId, request), RequestContext.getRequestId());
    }

    @GetMapping("/instructors/me/students")
    public ApiResponse<PageResponse<InstructorStudentItemDto>> queryMyStudents(
            @RequestParam(required = false) Integer learningStatus,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false, defaultValue = "1") Integer pageNo,
            @RequestParam(required = false, defaultValue = "20") Integer pageSize) {
        return ApiResponse.success(
                instructorService.queryMyStudents(SecurityUtil.currentUserId(), learningStatus, keyword, pageNo, pageSize),
                RequestContext.getRequestId());
    }
}
