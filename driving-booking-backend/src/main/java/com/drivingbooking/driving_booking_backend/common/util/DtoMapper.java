package com.drivingbooking.driving_booking_backend.common.util;

import com.drivingbooking.driving_booking_backend.infra.persistence.entity.InstructorProfileEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.InstructorUserRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.InstructorVehicleRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.ScheduleViewRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.StudentProfileEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.StudentTrainingProgressEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.StudentUserRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.SysUserEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.AppointmentViewRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.TrainingEvaluationEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.TrainingEvaluationViewRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.TrainingSessionRecordEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.TrainingSessionViewRow;
import com.drivingbooking.driving_booking_backend.modules.appointment.dto.AppointmentDto;
import com.drivingbooking.driving_booking_backend.modules.evaluation.dto.TrainingEvaluationDto;
import com.drivingbooking.driving_booking_backend.modules.instructor.dto.InstructorProfileDto;
import com.drivingbooking.driving_booking_backend.modules.instructor.dto.VehicleDto;
import com.drivingbooking.driving_booking_backend.modules.schedule.dto.ScheduleDto;
import com.drivingbooking.driving_booking_backend.modules.student.dto.StudentProfileDto;
import com.drivingbooking.driving_booking_backend.modules.student.dto.TrainingProgressDto;
import com.drivingbooking.driving_booking_backend.modules.training.dto.TrainingSessionDto;
import com.drivingbooking.driving_booking_backend.modules.user.dto.UserInfoDto;
import java.math.BigDecimal;

public final class DtoMapper {
    private DtoMapper() {
    }

    public static UserInfoDto toUserDto(SysUserEntity entity) {
        if (entity == null) {
            return null;
        }
        UserInfoDto dto = new UserInfoDto();
        dto.setId(entity.getId());
        dto.setUsername(entity.getUsername());
        dto.setRoleType(entity.getRoleType());
        dto.setRealName(entity.getRealName());
        dto.setPhone(entity.getPhone());
        dto.setEmail(entity.getEmail());
        dto.setAvatarUrl(entity.getAvatarUrl());
        dto.setGender(entity.getGender());
        dto.setStatus(entity.getStatus());
        dto.setLastLoginTime(entity.getLastLoginTime());
        return dto;
    }

    public static UserInfoDto toUserDto(StudentUserRow row) {
        if (row == null) {
            return null;
        }
        UserInfoDto dto = new UserInfoDto();
        dto.setId(row.getId());
        dto.setUsername(row.getUsername());
        dto.setRoleType(row.getRoleType());
        dto.setRealName(row.getRealName());
        dto.setPhone(row.getPhone());
        dto.setEmail(row.getEmail());
        dto.setAvatarUrl(row.getAvatarUrl());
        dto.setGender(row.getGender());
        dto.setStatus(row.getStatus());
        dto.setLastLoginTime(row.getLastLoginTime());
        return dto;
    }

    public static UserInfoDto toUserDto(InstructorUserRow row) {
        if (row == null) {
            return null;
        }
        UserInfoDto dto = new UserInfoDto();
        dto.setId(row.getId());
        dto.setUsername(row.getUsername());
        dto.setRoleType(row.getRoleType());
        dto.setRealName(row.getRealName());
        dto.setPhone(row.getPhone());
        dto.setEmail(row.getEmail());
        dto.setAvatarUrl(row.getAvatarUrl());
        dto.setGender(row.getGender());
        dto.setStatus(row.getStatus());
        dto.setLastLoginTime(row.getLastLoginTime());
        return dto;
    }

    public static StudentProfileDto toStudentDto(StudentProfileEntity entity) {
        if (entity == null) {
            return null;
        }
        StudentProfileDto dto = new StudentProfileDto();
        dto.setStudentId(entity.getId());
        dto.setUserId(entity.getUserId());
        dto.setStudentNo(entity.getStudentNo());
        dto.setIdCard(entity.getIdCard());
        dto.setBirthday(entity.getBirthday());
        dto.setAddress(entity.getAddress());
        dto.setEmergencyContact(entity.getEmergencyContact());
        dto.setEmergencyPhone(entity.getEmergencyPhone());
        dto.setEnrollmentStatus(entity.getEnrollmentStatus());
        dto.setLearningStatus(entity.getLearningStatus());
        dto.setCurrentSubject(entity.getCurrentSubject());
        dto.setAssignedInstructorId(entity.getAssignedInstructorId());
        dto.setRemark(entity.getRemark());
        return dto;
    }

    public static StudentProfileDto toStudentDto(StudentUserRow row) {
        if (row == null) {
            return null;
        }
        StudentProfileDto dto = new StudentProfileDto();
        dto.setStudentId(row.getStudentId());
        dto.setUserId(row.getUserId());
        dto.setStudentNo(row.getStudentNo());
        dto.setIdCard(row.getIdCard());
        dto.setBirthday(row.getBirthday());
        dto.setAddress(row.getAddress());
        dto.setEmergencyContact(row.getEmergencyContact());
        dto.setEmergencyPhone(row.getEmergencyPhone());
        dto.setEnrollmentStatus(row.getEnrollmentStatus());
        dto.setLearningStatus(row.getLearningStatus());
        dto.setCurrentSubject(row.getCurrentSubject());
        dto.setAssignedInstructorId(row.getAssignedInstructorId());
        dto.setRemark(row.getRemark());
        return dto;
    }

    public static InstructorProfileDto toInstructorDto(InstructorProfileEntity entity) {
        if (entity == null) {
            return null;
        }
        InstructorProfileDto dto = new InstructorProfileDto();
        dto.setInstructorId(entity.getId());
        dto.setUserId(entity.getUserId());
        dto.setInstructorNo(entity.getInstructorNo());
        dto.setIdCard(entity.getIdCard());
        dto.setLicenseType(entity.getLicenseType());
        dto.setTeachSubject(entity.getTeachSubject());
        dto.setHireDate(entity.getHireDate());
        dto.setExperienceYears(entity.getExperienceYears());
        dto.setIntro(entity.getIntro());
        dto.setQualificationDesc(entity.getQualificationDesc());
        dto.setAverageRating(entity.getAverageRating());
        dto.setTotalRatingCount(entity.getTotalRatingCount());
        dto.setStatus(entity.getStatus());
        return dto;
    }

    public static InstructorProfileDto toInstructorDto(InstructorUserRow row) {
        if (row == null) {
            return null;
        }
        InstructorProfileDto dto = new InstructorProfileDto();
        dto.setInstructorId(row.getInstructorId());
        dto.setUserId(row.getUserId());
        dto.setInstructorNo(row.getInstructorNo());
        dto.setIdCard(row.getIdCard());
        dto.setLicenseType(row.getLicenseType());
        dto.setTeachSubject(row.getTeachSubject());
        dto.setHireDate(row.getHireDate());
        dto.setExperienceYears(row.getExperienceYears());
        dto.setIntro(row.getIntro());
        dto.setQualificationDesc(row.getQualificationDesc());
        dto.setAverageRating(row.getAverageRating());
        dto.setTotalRatingCount(row.getTotalRatingCount());
        dto.setStatus(row.getInstructorStatus());
        return dto;
    }

    public static TrainingProgressDto toProgressDto(StudentTrainingProgressEntity entity) {
        if (entity == null) {
            TrainingProgressDto empty = new TrainingProgressDto();
            empty.setSubjectTwoHours(BigDecimal.ZERO);
            empty.setSubjectThreeHours(BigDecimal.ZERO);
            empty.setTotalTrainingHours(BigDecimal.ZERO);
            return empty;
        }
        TrainingProgressDto dto = new TrainingProgressDto();
        dto.setStudentId(entity.getStudentId());
        dto.setSubjectOneStatus(entity.getSubjectOneStatus());
        dto.setSubjectTwoStatus(entity.getSubjectTwoStatus());
        dto.setSubjectThreeStatus(entity.getSubjectThreeStatus());
        dto.setSubjectFourStatus(entity.getSubjectFourStatus());
        dto.setSubjectTwoHours(entity.getSubjectTwoHours());
        dto.setSubjectThreeHours(entity.getSubjectThreeHours());
        dto.setTotalTrainingHours(entity.getTotalTrainingHours());
        dto.setLastTrainingTime(entity.getLastTrainingTime());
        return dto;
    }

    public static VehicleDto toVehicleDto(InstructorVehicleRow row) {
        if (row == null) {
            return null;
        }
        VehicleDto dto = new VehicleDto();
        dto.setId(row.getVehicleId());
        dto.setPlateNo(row.getPlateNo());
        dto.setVehicleModel(row.getVehicleModel());
        dto.setBrand(row.getBrand());
        dto.setSubjectType(row.getSubjectType());
        dto.setSeatCount(row.getSeatCount());
        dto.setPurchaseDate(row.getPurchaseDate());
        dto.setStatus(row.getStatus());
        dto.setCurrentMileage(row.getCurrentMileage());
        dto.setRemark(row.getRemark());
        return dto;
    }

    public static ScheduleDto toScheduleDto(ScheduleViewRow row) {
        if (row == null) {
            return null;
        }
        ScheduleDto dto = new ScheduleDto();
        dto.setId(row.getId());
        dto.setInstructorId(row.getInstructorId());
        dto.setInstructorName(row.getInstructorName());
        dto.setVehicleId(row.getVehicleId());
        dto.setPlateNo(row.getPlateNo());
        dto.setSubjectType(row.getSubjectType());
        dto.setScheduleDate(row.getScheduleDate());
        dto.setStartTime(row.getStartTime());
        dto.setEndTime(row.getEndTime());
        dto.setMaxStudentCount(row.getMaxStudentCount());
        dto.setReservedCount(row.getReservedCount());
        dto.setScheduleStatus(row.getScheduleStatus());
        dto.setAutoConfirm(row.getAutoConfirm());
        return dto;
    }

    public static AppointmentDto toAppointmentDto(AppointmentViewRow row) {
        if (row == null) {
            return null;
        }
        AppointmentDto dto = new AppointmentDto();
        dto.setId(row.getId());
        dto.setAppointmentNo(row.getAppointmentNo());
        dto.setStudentId(row.getStudentId());
        dto.setStudentName(row.getStudentName());
        dto.setInstructorId(row.getInstructorId());
        dto.setInstructorName(row.getInstructorName());
        dto.setVehicleId(row.getVehicleId());
        dto.setPlateNo(row.getPlateNo());
        dto.setScheduleId(row.getScheduleId());
        dto.setSubjectType(row.getSubjectType());
        dto.setAppointmentDate(row.getAppointmentDate());
        dto.setStartTime(row.getStartTime());
        dto.setEndTime(row.getEndTime());
        dto.setStatus(row.getStatus());
        dto.setConfirmType(row.getConfirmType());
        dto.setConfirmTime(row.getConfirmTime());
        dto.setCancelTime(row.getCancelTime());
        dto.setCancelBy(row.getCancelBy());
        dto.setCancelReason(row.getCancelReason());
        return dto;
    }

    public static TrainingSessionDto toTrainingSessionDto(TrainingSessionViewRow row) {
        if (row == null) {
            return null;
        }
        TrainingSessionDto dto = new TrainingSessionDto();
        dto.setId(row.getId());
        dto.setAppointmentId(row.getAppointmentId());
        dto.setStudentId(row.getStudentId());
        dto.setStudentName(row.getStudentName());
        dto.setInstructorId(row.getInstructorId());
        dto.setVehicleId(row.getVehicleId());
        dto.setSubjectType(row.getSubjectType());
        dto.setStartTime(row.getStartTime());
        dto.setEndTime(row.getEndTime());
        dto.setDurationMinutes(row.getDurationMinutes());
        dto.setPerformanceComment(row.getPerformanceComment());
        dto.setDeductionItems(row.getDeductionItems());
        dto.setMasteryLevel(row.getMasteryLevel());
        dto.setAddedHours(row.getAddedHours());
        dto.setCreatedAt(row.getCreatedAt());
        return dto;
    }

    public static TrainingSessionDto toTrainingSessionDto(TrainingSessionRecordEntity entity) {
        if (entity == null) {
            return null;
        }
        TrainingSessionDto dto = new TrainingSessionDto();
        dto.setId(entity.getId());
        dto.setAppointmentId(entity.getAppointmentId());
        dto.setStudentId(entity.getStudentId());
        dto.setInstructorId(entity.getInstructorId());
        dto.setVehicleId(entity.getVehicleId());
        dto.setSubjectType(entity.getSubjectType());
        dto.setStartTime(entity.getStartTime());
        dto.setEndTime(entity.getEndTime());
        dto.setDurationMinutes(entity.getDurationMinutes());
        dto.setPerformanceComment(entity.getPerformanceComment());
        dto.setDeductionItems(entity.getDeductionItems());
        dto.setMasteryLevel(entity.getMasteryLevel());
        dto.setAddedHours(entity.getAddedHours());
        dto.setCreatedAt(entity.getCreatedAt());
        return dto;
    }

    public static TrainingEvaluationDto toTrainingEvaluationDto(TrainingEvaluationViewRow row) {
        if (row == null) {
            return null;
        }
        TrainingEvaluationDto dto = new TrainingEvaluationDto();
        dto.setId(row.getId());
        dto.setAppointmentId(row.getAppointmentId());
        dto.setStudentId(row.getStudentId());
        dto.setStudentName(row.getStudentName());
        dto.setInstructorId(row.getInstructorId());
        dto.setVehicleId(row.getVehicleId());
        dto.setTeachingRating(row.getTeachingRating());
        dto.setVehicleRating(row.getVehicleRating());
        dto.setServiceRating(row.getServiceRating());
        dto.setContent(row.getContent());
        dto.setIsAnonymous(row.getIsAnonymous());
        dto.setCreatedAt(row.getCreatedAt());
        return dto;
    }

    public static TrainingEvaluationDto toTrainingEvaluationDto(TrainingEvaluationEntity entity) {
        if (entity == null) {
            return null;
        }
        TrainingEvaluationDto dto = new TrainingEvaluationDto();
        dto.setId(entity.getId());
        dto.setAppointmentId(entity.getAppointmentId());
        dto.setStudentId(entity.getStudentId());
        dto.setInstructorId(entity.getInstructorId());
        dto.setVehicleId(entity.getVehicleId());
        dto.setTeachingRating(entity.getTeachingRating());
        dto.setVehicleRating(entity.getVehicleRating());
        dto.setServiceRating(entity.getServiceRating());
        dto.setContent(entity.getContent());
        dto.setIsAnonymous(entity.getIsAnonymous());
        dto.setCreatedAt(entity.getCreatedAt());
        return dto;
    }
}
