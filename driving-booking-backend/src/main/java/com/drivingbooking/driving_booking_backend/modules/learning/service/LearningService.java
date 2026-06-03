package com.drivingbooking.driving_booking_backend.modules.learning.service;

import com.drivingbooking.driving_booking_backend.common.api.ErrorCode;
import com.drivingbooking.driving_booking_backend.common.api.PageResponse;
import com.drivingbooking.driving_booking_backend.common.exception.BusinessException;
import com.drivingbooking.driving_booking_backend.common.util.PageQuery;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.LearningCategoryEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.LearningMaterialEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.LearningMaterialWithRecordRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.LearningRecordEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.LearningSummaryRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.StudentProfileEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.LearningCategoryMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.LearningMaterialMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.LearningRecordMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.StudentProfileMapper;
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
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LearningService {
    private final LearningCategoryMapper learningCategoryMapper;
    private final LearningMaterialMapper learningMaterialMapper;
    private final LearningRecordMapper learningRecordMapper;
    private final StudentProfileMapper studentProfileMapper;

    public LearningService(
            LearningCategoryMapper learningCategoryMapper,
            LearningMaterialMapper learningMaterialMapper,
            LearningRecordMapper learningRecordMapper,
            StudentProfileMapper studentProfileMapper) {
        this.learningCategoryMapper = learningCategoryMapper;
        this.learningMaterialMapper = learningMaterialMapper;
        this.learningRecordMapper = learningRecordMapper;
        this.studentProfileMapper = studentProfileMapper;
    }

    public List<LearningCategoryDto> categories(Integer subjectType) {
        if (subjectType == null) {
            throw BusinessException.of(ErrorCode.VALIDATION_ERROR, "subjectType不能为空");
        }
        List<LearningCategoryEntity> all = learningCategoryMapper.findBySubject(subjectType)
                .stream()
                .filter(c -> c.getStatus() != null && c.getStatus() == 1)
                .collect(Collectors.toList());
        return toCategoryTree(all);
    }

    @Transactional
    public LearningCategoryDto createCategory(CreateLearningCategoryRequest request) {
        LearningCategoryEntity entity = new LearningCategoryEntity();
        entity.setSubjectType(request.getSubjectType());
        entity.setParentId(request.getParentId());
        entity.setCategoryName(request.getCategoryName());
        entity.setSortNo(request.getSortNo() == null ? 0 : request.getSortNo());
        entity.setStatus(request.getStatus() == null ? 1 : request.getStatus());
        learningCategoryMapper.insert(entity);
        return toCategoryDto(learningCategoryMapper.findById(entity.getId()));
    }

    @Transactional
    public LearningCategoryDto updateCategory(Long id, UpdateLearningCategoryRequest request) {
        LearningCategoryEntity current = learningCategoryMapper.findById(id);
        if (current == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "分类不存在");
        }
        LearningCategoryEntity update = new LearningCategoryEntity();
        update.setId(id);
        update.setCategoryName(request.getCategoryName());
        update.setSortNo(request.getSortNo());
        update.setStatus(request.getStatus());
        learningCategoryMapper.update(update);
        return toCategoryDto(learningCategoryMapper.findById(id));
    }

    public PageResponse<LearningMaterialDto> queryMaterials(
            Integer subjectType,
            Long categoryId,
            Integer materialType,
            String keyword,
            Integer pageNo,
            Integer pageSize) {
        if (subjectType == null) {
            throw BusinessException.of(ErrorCode.VALIDATION_ERROR, "subjectType不能为空");
        }
        int safePageNo = PageQuery.safePageNo(pageNo);
        int safePageSize = PageQuery.safePageSize(pageSize);
        int offset = PageQuery.offset(safePageNo, safePageSize);
        List<LearningMaterialDto> list = learningMaterialMapper
                .queryPage(subjectType, categoryId, materialType, keyword, offset, safePageSize)
                .stream()
                .map(this::toMaterialDto)
                .collect(Collectors.toList());
        long total = learningMaterialMapper.countPage(subjectType, categoryId, materialType, keyword);
        return PageResponse.of(list, safePageNo, safePageSize, total);
    }

    public PageResponse<LearningMaterialDto> queryAdminMaterials(
            Integer subjectType,
            Long categoryId,
            Integer materialType,
            Integer status,
            String keyword,
            Integer pageNo,
            Integer pageSize) {
        if (subjectType == null) {
            throw BusinessException.of(ErrorCode.VALIDATION_ERROR, "subjectType不能为空");
        }
        int safePageNo = PageQuery.safePageNo(pageNo);
        int safePageSize = PageQuery.safePageSize(pageSize);
        int offset = PageQuery.offset(safePageNo, safePageSize);
        List<LearningMaterialDto> list = learningMaterialMapper
                .queryAdminPage(subjectType, categoryId, materialType, status, keyword, offset, safePageSize)
                .stream()
                .map(this::toMaterialDto)
                .collect(Collectors.toList());
        long total = learningMaterialMapper.countAdminPage(subjectType, categoryId, materialType, status, keyword);
        return PageResponse.of(list, safePageNo, safePageSize, total);
    }

    public LearningMaterialDetailDto materialDetail(Long materialId, Long studentUserId) {
        StudentProfileEntity student = mustGetStudent(studentUserId);
        LearningMaterialWithRecordRow row = learningMaterialMapper.findDetailWithRecord(materialId, student.getId());
        if (row == null || row.getStatus() == null || row.getStatus() != 1) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "资料不存在");
        }
        LearningProgressDto record = null;
        if (row.getRecordId() != null) {
            record = new LearningProgressDto();
            record.setMaterialId(materialId);
            record.setStudyStatus(row.getStudyStatus());
            record.setProgressPercent(row.getProgressPercent());
            record.setStudyDurationSeconds(row.getStudyDurationSeconds());
            record.setLastStudyTime(row.getLastStudyTime());
        }
        return LearningMaterialDetailDto.builder()
                .material(toMaterialDto(row))
                .record(record)
                .build();
    }

    @Transactional
    public LearningMaterialDto createMaterial(CreateLearningMaterialRequest request) {
        rejectLocalMediaPath(request.getCoverUrl());
        rejectLocalMediaPath(request.getVideoUrl());
        rejectLocalMediaPath(request.getContentText());
        LearningMaterialEntity entity = new LearningMaterialEntity();
        entity.setCategoryId(request.getCategoryId());
        entity.setTitle(request.getTitle());
        entity.setMaterialType(request.getMaterialType());
        entity.setCoverUrl(request.getCoverUrl());
        entity.setContentText(request.getContentText());
        entity.setVideoUrl(request.getVideoUrl());
        entity.setDurationSeconds(request.getDurationSeconds());
        entity.setSubjectType(request.getSubjectType());
        entity.setStatus(request.getStatus() == null ? 1 : request.getStatus());
        learningMaterialMapper.insert(entity);
        return toMaterialDto(learningMaterialMapper.findById(entity.getId()));
    }

    @Transactional
    public LearningMaterialDto updateMaterial(Long id, UpdateLearningMaterialRequest request) {
        LearningMaterialEntity current = learningMaterialMapper.findById(id);
        if (current == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "资料不存在");
        }
        rejectLocalMediaPath(request.getCoverUrl());
        rejectLocalMediaPath(request.getVideoUrl());
        rejectLocalMediaPath(request.getContentText());
        LearningMaterialEntity update = new LearningMaterialEntity();
        update.setId(id);
        update.setCategoryId(request.getCategoryId());
        update.setTitle(request.getTitle());
        update.setMaterialType(request.getMaterialType());
        update.setCoverUrl(request.getCoverUrl());
        update.setContentText(request.getContentText());
        update.setVideoUrl(request.getVideoUrl());
        update.setDurationSeconds(request.getDurationSeconds());
        update.setSubjectType(request.getSubjectType());
        update.setStatus(request.getStatus());
        learningMaterialMapper.update(update);
        return toMaterialDto(learningMaterialMapper.findById(id));
    }

    @Transactional
    public void deleteMaterial(Long id) {
        LearningMaterialEntity current = learningMaterialMapper.findById(id);
        if (current == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "资料不存在");
        }
        learningRecordMapper.deleteByMaterialId(id);
        learningMaterialMapper.deleteById(id);
    }

    @Transactional
    public LearningProgressDto updateProgress(Long materialId, Long studentUserId, UpdateLearningProgressRequest request) {
        StudentProfileEntity student = mustGetStudent(studentUserId);
        LearningMaterialEntity material = learningMaterialMapper.findById(materialId);
        if (material == null || material.getStatus() == null || material.getStatus() != 1) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "资料不存在");
        }
        LocalDateTime now = LocalDateTime.now();
        LearningRecordEntity record = learningRecordMapper.findByStudentAndMaterial(student.getId(), materialId);
        int nextDuration = Math.max(0, request.getStudyDurationSeconds());
        int nextProgress = Math.max(0, Math.min(100, request.getProgressPercent()));
        int nextStatus = request.getStudyStatus();
        if (material.getDurationSeconds() != null && material.getDurationSeconds() > 0 && nextDuration >= material.getDurationSeconds()) {
            nextProgress = 100;
            nextStatus = 2;
        }
        if (record == null) {
            record = new LearningRecordEntity();
            record.setStudentId(student.getId());
            record.setMaterialId(materialId);
            record.setStudyStatus(nextStatus);
            record.setProgressPercent(nextProgress);
            record.setStudyDurationSeconds(nextDuration);
            record.setLastStudyTime(now);
            learningRecordMapper.insert(record);
        } else {
            nextDuration = Math.max(record.getStudyDurationSeconds() == null ? 0 : record.getStudyDurationSeconds(), nextDuration);
            nextProgress = Math.max(record.getProgressPercent() == null ? 0 : record.getProgressPercent(), nextProgress);
            if (material.getDurationSeconds() != null && material.getDurationSeconds() > 0 && nextDuration >= material.getDurationSeconds()) {
                nextProgress = 100;
                nextStatus = 2;
            } else if ((record.getStudyStatus() != null && record.getStudyStatus() == 2) || nextProgress >= 100) {
                nextStatus = 2;
                nextProgress = 100;
            } else if (nextDuration > 0 || nextProgress > 0) {
                nextStatus = 1;
            }
            record.setStudyStatus(nextStatus);
            record.setProgressPercent(nextProgress);
            record.setStudyDurationSeconds(nextDuration);
            record.setLastStudyTime(now);
            learningRecordMapper.update(record);
        }
        LearningProgressDto dto = new LearningProgressDto();
        dto.setMaterialId(materialId);
        dto.setStudyStatus(record.getStudyStatus());
        dto.setProgressPercent(record.getProgressPercent());
        dto.setStudyDurationSeconds(record.getStudyDurationSeconds());
        dto.setLastStudyTime(now);
        return dto;
    }

    public LearningSummaryDto summary(Long studentUserId, Integer subjectType) {
        StudentProfileEntity student = mustGetStudent(studentUserId);
        LearningSummaryRow row = learningRecordMapper.summary(student.getId(), subjectType);
        LearningSummaryDto dto = new LearningSummaryDto();
        dto.setTotalMaterials(row == null || row.getTotalMaterials() == null ? 0 : row.getTotalMaterials());
        dto.setCompletedMaterials(row == null || row.getCompletedMaterials() == null ? 0 : row.getCompletedMaterials());
        dto.setTotalStudyDurationSeconds(
                row == null || row.getTotalStudyDurationSeconds() == null ? 0 : row.getTotalStudyDurationSeconds());
        dto.setCompletionRate(row == null ? java.math.BigDecimal.ZERO : row.getCompletionRate());
        return dto;
    }

    private StudentProfileEntity mustGetStudent(Long studentUserId) {
        StudentProfileEntity student = studentProfileMapper.findByUserId(studentUserId);
        if (student == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "学员档案不存在");
        }
        return student;
    }

    private LearningMaterialDto toMaterialDto(LearningMaterialEntity entity) {
        LearningMaterialDto dto = new LearningMaterialDto();
        dto.setId(entity.getId());
        dto.setCategoryId(entity.getCategoryId());
        dto.setTitle(entity.getTitle());
        dto.setMaterialType(entity.getMaterialType());
        dto.setCoverUrl(entity.getCoverUrl());
        dto.setContentText(entity.getContentText());
        dto.setVideoUrl(entity.getVideoUrl());
        dto.setDurationSeconds(entity.getDurationSeconds());
        dto.setSubjectType(entity.getSubjectType());
        dto.setStatus(entity.getStatus());
        return dto;
    }

    private LearningMaterialDto toMaterialDto(LearningMaterialWithRecordRow row) {
        LearningMaterialDto dto = new LearningMaterialDto();
        dto.setId(row.getId());
        dto.setCategoryId(row.getCategoryId());
        dto.setTitle(row.getTitle());
        dto.setMaterialType(row.getMaterialType());
        dto.setCoverUrl(row.getCoverUrl());
        dto.setContentText(row.getContentText());
        dto.setVideoUrl(row.getVideoUrl());
        dto.setDurationSeconds(row.getDurationSeconds());
        dto.setSubjectType(row.getSubjectType());
        dto.setStatus(row.getStatus());
        return dto;
    }

    private LearningCategoryDto toCategoryDto(LearningCategoryEntity entity) {
        LearningCategoryDto dto = new LearningCategoryDto();
        dto.setId(entity.getId());
        dto.setParentId(entity.getParentId());
        dto.setCategoryName(entity.getCategoryName());
        dto.setSortNo(entity.getSortNo());
        dto.setStatus(entity.getStatus());
        return dto;
    }

    private List<LearningCategoryDto> toCategoryTree(List<LearningCategoryEntity> categories) {
        Map<Long, LearningCategoryDto> map = new HashMap<>();
        List<LearningCategoryDto> roots = new ArrayList<>();
        for (LearningCategoryEntity entity : categories) {
            map.put(entity.getId(), toCategoryDto(entity));
        }
        for (LearningCategoryEntity entity : categories) {
            LearningCategoryDto current = map.get(entity.getId());
            if (entity.getParentId() == null || !map.containsKey(entity.getParentId())) {
                roots.add(current);
            } else {
                map.get(entity.getParentId()).getChildren().add(current);
            }
        }
        return roots;
    }

    private void rejectLocalMediaPath(String value) {
        if (value == null || value.isBlank()) {
            return;
        }
        String trimmed = value.trim().replaceAll("^['\\\"]|['\\\"]$", "");
        if (trimmed.matches(".*[A-Za-z]:[\\\\/].*") || trimmed.toLowerCase().startsWith("file://") || trimmed.startsWith("\\\\")) {
            throw BusinessException.of(ErrorCode.VALIDATION_ERROR, "请先上传本地图片或视频，不能直接保存本地文件路径");
        }
    }
}
