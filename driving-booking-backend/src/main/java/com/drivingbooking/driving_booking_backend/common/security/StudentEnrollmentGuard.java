package com.drivingbooking.driving_booking_backend.common.security;

import com.drivingbooking.driving_booking_backend.common.api.ErrorCode;
import com.drivingbooking.driving_booking_backend.common.exception.BusinessException;
import com.drivingbooking.driving_booking_backend.common.util.SecurityUtil;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.StudentProfileEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.StudentProfileMapper;
import org.springframework.stereotype.Component;

@Component
public class StudentEnrollmentGuard {
    private static final int ENROLLMENT_APPROVED = 1;

    private final StudentProfileMapper studentProfileMapper;

    public StudentEnrollmentGuard(StudentProfileMapper studentProfileMapper) {
        this.studentProfileMapper = studentProfileMapper;
    }

    public void assertApprovedForStudent() {
        if (!"student".equals(SecurityUtil.currentRoleType())) {
            return;
        }

        StudentProfileEntity profile = studentProfileMapper.findByUserId(SecurityUtil.currentUserId());
        if (profile == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "学员档案不存在");
        }
        if (profile.getEnrollmentStatus() == null || profile.getEnrollmentStatus() != ENROLLMENT_APPROVED) {
            throw BusinessException.of(ErrorCode.INVALID_STATE, "学员报名审核通过后才可使用该功能");
        }
    }
}
