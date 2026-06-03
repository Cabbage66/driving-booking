package com.drivingbooking.driving_booking_backend.modules.student.service;

import com.drivingbooking.driving_booking_backend.common.api.ErrorCode;
import com.drivingbooking.driving_booking_backend.common.api.PageResponse;
import com.drivingbooking.driving_booking_backend.common.exception.BusinessException;
import com.drivingbooking.driving_booking_backend.common.util.DtoMapper;
import com.drivingbooking.driving_booking_backend.common.util.PageQuery;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.InstructorProfileEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.StudentProfileEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.StudentTrainingProgressEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.StudentUserRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.InstructorProfileMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.StudentProfileMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.StudentTrainingProgressMapper;
import com.drivingbooking.driving_booking_backend.modules.admin.dto.AssignInstructorResponse;
import com.drivingbooking.driving_booking_backend.modules.admin.dto.AuditStudentResponse;
import com.drivingbooking.driving_booking_backend.modules.student.dto.AdminStudentDetailDto;
import com.drivingbooking.driving_booking_backend.modules.student.dto.AdminStudentItemDto;
import com.drivingbooking.driving_booking_backend.modules.student.dto.StudentProfileWithProgressDto;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StudentService {
    private final StudentProfileMapper studentProfileMapper;
    private final StudentTrainingProgressMapper studentTrainingProgressMapper;
    private final InstructorProfileMapper instructorProfileMapper;

    public StudentService(
            StudentProfileMapper studentProfileMapper,
            StudentTrainingProgressMapper studentTrainingProgressMapper,
            InstructorProfileMapper instructorProfileMapper) {
        this.studentProfileMapper = studentProfileMapper;
        this.studentTrainingProgressMapper = studentTrainingProgressMapper;
        this.instructorProfileMapper = instructorProfileMapper;
    }

    public StudentProfileWithProgressDto getMyProfile(Long userId) {
        StudentProfileEntity profile = studentProfileMapper.findByUserId(userId);
        if (profile == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "学员档案不存在");
        }
        StudentTrainingProgressEntity progress = studentTrainingProgressMapper.findByStudentId(profile.getId());
        return StudentProfileWithProgressDto.builder()
                .studentProfile(DtoMapper.toStudentDto(profile))
                .progress(DtoMapper.toProgressDto(progress))
                .build();
    }

    public PageResponse<AdminStudentItemDto> queryAdminStudents(
            Integer enrollmentStatus,
            Integer learningStatus,
            Integer currentSubject,
            Long instructorId,
            String keyword,
            Integer pageNo,
            Integer pageSize) {
        int safePageNo = PageQuery.safePageNo(pageNo);
        int safePageSize = PageQuery.safePageSize(pageSize);
        int offset = PageQuery.offset(safePageNo, safePageSize);

        List<AdminStudentItemDto> list = studentProfileMapper
                .queryAdminPage(enrollmentStatus, learningStatus, currentSubject, instructorId, keyword, offset, safePageSize)
                .stream()
                .map(this::toAdminStudentItem)
                .collect(Collectors.toList());
        long total = studentProfileMapper.countAdminPage(enrollmentStatus, learningStatus, currentSubject, instructorId, keyword);
        return PageResponse.of(list, safePageNo, safePageSize, total);
    }

    public AdminStudentDetailDto getAdminStudentDetail(Long studentId) {
        StudentProfileEntity profile = studentProfileMapper.findById(studentId);
        if (profile == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "学员不存在");
        }
        StudentUserRow target = studentProfileMapper.findAdminRowByStudentId(studentId);
        if (target == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "学员不存在");
        }
        StudentTrainingProgressEntity progress = studentTrainingProgressMapper.findByStudentId(studentId);
        return AdminStudentDetailDto.builder()
                .user(DtoMapper.toUserDto(target))
                .profile(DtoMapper.toStudentDto(profile))
                .progress(DtoMapper.toProgressDto(progress))
                .build();
    }

    @Transactional
    public AuditStudentResponse auditStudent(Long studentId, Integer enrollmentStatus, String remark) {
        StudentProfileEntity profile = studentProfileMapper.findById(studentId);
        if (profile == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "学员不存在");
        }
        studentProfileMapper.audit(studentId, enrollmentStatus, remark);
        return AuditStudentResponse.builder()
                .studentId(studentId)
                .enrollmentStatus(enrollmentStatus)
                .remark(remark)
                .auditedAt(LocalDateTime.now())
                .build();
    }

    @Transactional
    public AssignInstructorResponse assignInstructor(Long studentId, Long instructorId, String remark) {
        StudentProfileEntity profile = studentProfileMapper.findById(studentId);
        if (profile == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "学员不存在");
        }
        InstructorProfileEntity instructor = instructorProfileMapper.findById(instructorId);
        if (instructor == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "教练不存在");
        }
        if (instructor.getStatus() == null || instructor.getStatus() != 1) {
            throw BusinessException.of(ErrorCode.INVALID_STATE, "教练状态不可分配");
        }
        studentProfileMapper.assignInstructor(studentId, instructorId, remark);
        return AssignInstructorResponse.builder()
                .studentId(studentId)
                .instructorId(instructorId)
                .assignedAt(LocalDateTime.now())
                .build();
    }

    private AdminStudentItemDto toAdminStudentItem(StudentUserRow row) {
        return AdminStudentItemDto.builder()
                .user(DtoMapper.toUserDto(row))
                .profile(DtoMapper.toStudentDto(row))
                .build();
    }
}
