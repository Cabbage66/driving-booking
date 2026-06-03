package com.drivingbooking.driving_booking_backend.modules.learning.controller;

import com.drivingbooking.driving_booking_backend.common.api.ApiResponse;
import com.drivingbooking.driving_booking_backend.common.api.PageResponse;
import com.drivingbooking.driving_booking_backend.common.security.StudentEnrollmentGuard;
import com.drivingbooking.driving_booking_backend.common.util.RequestContext;
import com.drivingbooking.driving_booking_backend.common.util.SecurityUtil;
import com.drivingbooking.driving_booking_backend.modules.learning.dto.CreateLearningCategoryRequest;
import com.drivingbooking.driving_booking_backend.modules.learning.dto.CreateLearningMaterialRequest;
import com.drivingbooking.driving_booking_backend.modules.learning.dto.LearningCategoryDto;
import com.drivingbooking.driving_booking_backend.modules.learning.dto.LearningMaterialDetailDto;
import com.drivingbooking.driving_booking_backend.modules.learning.dto.LearningMaterialDto;
import com.drivingbooking.driving_booking_backend.modules.learning.dto.LearningProgressDto;
import com.drivingbooking.driving_booking_backend.modules.learning.dto.LearningSummaryDto;
import com.drivingbooking.driving_booking_backend.modules.learning.dto.UpdateLearningCategoryRequest;
import com.drivingbooking.driving_booking_backend.modules.learning.dto.UpdateLearningMaterialRequest;
import com.drivingbooking.driving_booking_backend.modules.learning.dto.UpdateLearningProgressRequest;
import com.drivingbooking.driving_booking_backend.modules.learning.service.LearningService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class LearningController {
    private final LearningService learningService;
    private final StudentEnrollmentGuard studentEnrollmentGuard;

    public LearningController(LearningService learningService, StudentEnrollmentGuard studentEnrollmentGuard) {
        this.learningService = learningService;
        this.studentEnrollmentGuard = studentEnrollmentGuard;
    }

    @GetMapping("/learning/categories")
    public ApiResponse<List<LearningCategoryDto>> categories(@RequestParam Integer subjectType) {
        studentEnrollmentGuard.assertApprovedForStudent();
        return ApiResponse.success(learningService.categories(subjectType), RequestContext.getRequestId());
    }

    @PostMapping("/admin/learning/categories")
    public ApiResponse<LearningCategoryDto> createCategory(@Valid @RequestBody CreateLearningCategoryRequest request) {
        return ApiResponse.success(learningService.createCategory(request), RequestContext.getRequestId());
    }

    @PutMapping("/admin/learning/categories/{id}")
    public ApiResponse<LearningCategoryDto> updateCategory(
            @PathVariable Long id,
            @Valid @RequestBody UpdateLearningCategoryRequest request) {
        return ApiResponse.success(learningService.updateCategory(id, request), RequestContext.getRequestId());
    }

    @GetMapping("/learning/materials")
    public ApiResponse<PageResponse<LearningMaterialDto>> materials(
            @RequestParam Integer subjectType,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Integer materialType,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false, defaultValue = "1") Integer pageNo,
            @RequestParam(required = false, defaultValue = "20") Integer pageSize) {
        studentEnrollmentGuard.assertApprovedForStudent();
        return ApiResponse.success(
                learningService.queryMaterials(subjectType, categoryId, materialType, keyword, pageNo, pageSize),
                RequestContext.getRequestId());
    }

    @GetMapping("/admin/learning/materials")
    public ApiResponse<PageResponse<LearningMaterialDto>> adminMaterials(
            @RequestParam Integer subjectType,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Integer materialType,
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false, defaultValue = "1") Integer pageNo,
            @RequestParam(required = false, defaultValue = "20") Integer pageSize) {
        return ApiResponse.success(
                learningService.queryAdminMaterials(subjectType, categoryId, materialType, status, keyword, pageNo, pageSize),
                RequestContext.getRequestId());
    }

    @GetMapping("/learning/materials/{id}")
    public ApiResponse<LearningMaterialDetailDto> materialDetail(@PathVariable Long id) {
        studentEnrollmentGuard.assertApprovedForStudent();
        return ApiResponse.success(
                learningService.materialDetail(id, SecurityUtil.currentUserId()),
                RequestContext.getRequestId());
    }

    @PostMapping("/admin/learning/materials")
    public ApiResponse<LearningMaterialDto> createMaterial(@Valid @RequestBody CreateLearningMaterialRequest request) {
        return ApiResponse.success(learningService.createMaterial(request), RequestContext.getRequestId());
    }

    @PutMapping("/admin/learning/materials/{id}")
    public ApiResponse<LearningMaterialDto> updateMaterial(
            @PathVariable Long id,
            @Valid @RequestBody UpdateLearningMaterialRequest request) {
        return ApiResponse.success(learningService.updateMaterial(id, request), RequestContext.getRequestId());
    }

    @DeleteMapping("/admin/learning/materials/{id}")
    public ApiResponse<Boolean> deleteMaterial(@PathVariable Long id) {
        learningService.deleteMaterial(id);
        return ApiResponse.success(Boolean.TRUE, RequestContext.getRequestId());
    }

    @PutMapping("/learning/materials/{id}/progress")
    public ApiResponse<LearningProgressDto> updateProgress(
            @PathVariable Long id,
            @Valid @RequestBody UpdateLearningProgressRequest request) {
        studentEnrollmentGuard.assertApprovedForStudent();
        return ApiResponse.success(
                learningService.updateProgress(id, SecurityUtil.currentUserId(), request),
                RequestContext.getRequestId());
    }

    @GetMapping("/learning/records/summary")
    public ApiResponse<LearningSummaryDto> summary(@RequestParam(required = false) Integer subjectType) {
        studentEnrollmentGuard.assertApprovedForStudent();
        return ApiResponse.success(
                learningService.summary(SecurityUtil.currentUserId(), subjectType),
                RequestContext.getRequestId());
    }
}
