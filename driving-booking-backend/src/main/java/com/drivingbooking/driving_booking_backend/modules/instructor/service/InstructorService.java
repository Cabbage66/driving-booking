package com.drivingbooking.driving_booking_backend.modules.instructor.service;

import com.drivingbooking.driving_booking_backend.common.api.ErrorCode;
import com.drivingbooking.driving_booking_backend.common.api.PageResponse;
import com.drivingbooking.driving_booking_backend.common.exception.BusinessException;
import com.drivingbooking.driving_booking_backend.common.util.DtoMapper;
import com.drivingbooking.driving_booking_backend.common.util.PageQuery;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.InstructorProfileEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.InstructorUserRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.InstructorVehicleRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.StudentTrainingProgressEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.StudentUserRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.SysUserEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.InstructorProfileMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.InstructorVehicleMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.StudentProfileMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.StudentTrainingProgressMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.SysUserMapper;
import com.drivingbooking.driving_booking_backend.modules.admin.dto.CreateInstructorRequest;
import com.drivingbooking.driving_booking_backend.modules.admin.dto.UpdateInstructorRequest;
import com.drivingbooking.driving_booking_backend.modules.instructor.dto.InstructorDetailDto;
import com.drivingbooking.driving_booking_backend.modules.instructor.dto.InstructorListItemDto;
import com.drivingbooking.driving_booking_backend.modules.instructor.dto.InstructorStudentItemDto;
import com.drivingbooking.driving_booking_backend.modules.instructor.dto.VehicleDto;
import com.drivingbooking.driving_booking_backend.modules.student.dto.TrainingProgressDto;
import java.math.BigDecimal;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class InstructorService {
    private final InstructorProfileMapper instructorProfileMapper;
    private final SysUserMapper sysUserMapper;
    private final InstructorVehicleMapper instructorVehicleMapper;
    private final StudentProfileMapper studentProfileMapper;
    private final StudentTrainingProgressMapper studentTrainingProgressMapper;
    private final PasswordEncoder passwordEncoder;

    public InstructorService(
            InstructorProfileMapper instructorProfileMapper,
            SysUserMapper sysUserMapper,
            InstructorVehicleMapper instructorVehicleMapper,
            StudentProfileMapper studentProfileMapper,
            StudentTrainingProgressMapper studentTrainingProgressMapper,
            PasswordEncoder passwordEncoder) {
        this.instructorProfileMapper = instructorProfileMapper;
        this.sysUserMapper = sysUserMapper;
        this.instructorVehicleMapper = instructorVehicleMapper;
        this.studentProfileMapper = studentProfileMapper;
        this.studentTrainingProgressMapper = studentTrainingProgressMapper;
        this.passwordEncoder = passwordEncoder;
    }

    public PageResponse<InstructorListItemDto> queryInstructors(Integer subjectType, String keyword, Integer pageNo, Integer pageSize) {
        int safePageNo = PageQuery.safePageNo(pageNo);
        int safePageSize = PageQuery.safePageSize(pageSize);
        int offset = PageQuery.offset(safePageNo, safePageSize);

        List<InstructorListItemDto> list = instructorProfileMapper
                .queryPublicPage(subjectType, keyword, offset, safePageSize)
                .stream()
                .map(this::toInstructorListItem)
                .collect(Collectors.toList());
        long total = instructorProfileMapper.countPublicPage(subjectType, keyword);
        return PageResponse.of(list, safePageNo, safePageSize, total);
    }

    public InstructorDetailDto getInstructorDetail(Long instructorId) {
        InstructorUserRow row = instructorProfileMapper.findDetailById(instructorId);
        if (row == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "教练不存在");
        }
        List<VehicleDto> vehicles = instructorVehicleMapper.findActiveVehiclesByInstructor(instructorId)
                .stream()
                .map(DtoMapper::toVehicleDto)
                .collect(Collectors.toList());
        return InstructorDetailDto.builder()
                .instructor(DtoMapper.toInstructorDto(row))
                .user(DtoMapper.toUserDto(row))
                .vehicles(vehicles)
                .recentEvaluations(Collections.emptyList())
                .build();
    }

    @Transactional
    public InstructorDetailDto createInstructor(CreateInstructorRequest request) {
        checkCreateInstructorConflict(request.getUsername(), request.getPhone(), request.getEmail(), request.getInstructorNo(), request.getIdCard());

        SysUserEntity user = new SysUserEntity();
        user.setUsername(request.getUsername());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRoleType("instructor");
        user.setPhone(request.getPhone());
        user.setEmail(blankToNull(request.getEmail()));
        user.setRealName(request.getRealName());
        user.setGender(request.getGender() == null ? 0 : request.getGender());
        user.setStatus(toUserStatusByInstructorStatus(request.getStatus()));
        user.setDeletedFlag(0);
        sysUserMapper.insert(user);

        InstructorProfileEntity profile = new InstructorProfileEntity();
        profile.setUserId(user.getId());
        profile.setInstructorNo(request.getInstructorNo());
        profile.setIdCard(request.getIdCard());
        profile.setLicenseType(request.getLicenseType());
        profile.setTeachSubject(request.getTeachSubject());
        profile.setHireDate(request.getHireDate());
        profile.setExperienceYears(request.getExperienceYears() == null ? 0 : request.getExperienceYears());
        profile.setIntro(request.getIntro());
        profile.setQualificationDesc(request.getQualificationDesc());
        profile.setAverageRating(BigDecimal.ZERO);
        profile.setTotalRatingCount(0);
        profile.setStatus(request.getStatus());
        instructorProfileMapper.insert(profile);

        return InstructorDetailDto.builder()
                .instructor(DtoMapper.toInstructorDto(profile))
                .user(DtoMapper.toUserDto(user))
                .vehicles(Collections.emptyList())
                .recentEvaluations(Collections.emptyList())
                .build();
    }

    @Transactional
    public InstructorDetailDto updateInstructor(Long instructorId, UpdateInstructorRequest request) {
        InstructorProfileEntity profile = instructorProfileMapper.findById(instructorId);
        if (profile == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "教练不存在");
        }
        SysUserEntity user = sysUserMapper.findById(profile.getUserId());
        if (user == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "教练用户不存在");
        }

        if (request.getPhone() != null && !request.getPhone().isBlank()
                && sysUserMapper.countByPhoneExcludeId(request.getPhone(), user.getId()) > 0) {
            throw BusinessException.of(ErrorCode.CONFLICT, "手机号已存在");
        }
        if (request.getEmail() != null && !request.getEmail().isBlank()
                && sysUserMapper.countByEmailExcludeId(request.getEmail(), user.getId()) > 0) {
            throw BusinessException.of(ErrorCode.CONFLICT, "邮箱已存在");
        }
        if (request.getInstructorNo() != null && !request.getInstructorNo().isBlank()
                && instructorProfileMapper.countByInstructorNoExcludeId(request.getInstructorNo(), instructorId) > 0) {
            throw BusinessException.of(ErrorCode.CONFLICT, "教练编号已存在");
        }
        if (request.getIdCard() != null && !request.getIdCard().isBlank()
                && instructorProfileMapper.countByIdCardExcludeId(request.getIdCard(), instructorId) > 0) {
            throw BusinessException.of(ErrorCode.CONFLICT, "身份证号已存在");
        }

        SysUserEntity userUpdate = new SysUserEntity();
        userUpdate.setId(user.getId());
        userUpdate.setRealName(request.getRealName());
        userUpdate.setPhone(blankToNull(request.getPhone()));
        userUpdate.setEmail(blankToNull(request.getEmail()));
        userUpdate.setAvatarUrl(request.getAvatarUrl());
        userUpdate.setGender(request.getGender());
        sysUserMapper.updateProfile(userUpdate);

        InstructorProfileEntity profileUpdate = new InstructorProfileEntity();
        profileUpdate.setId(instructorId);
        profileUpdate.setInstructorNo(request.getInstructorNo());
        profileUpdate.setIdCard(request.getIdCard());
        profileUpdate.setLicenseType(request.getLicenseType());
        profileUpdate.setTeachSubject(request.getTeachSubject());
        profileUpdate.setHireDate(request.getHireDate());
        profileUpdate.setExperienceYears(request.getExperienceYears());
        profileUpdate.setIntro(request.getIntro());
        profileUpdate.setQualificationDesc(request.getQualificationDesc());
        profileUpdate.setStatus(request.getStatus());
        instructorProfileMapper.update(profileUpdate);

        if (request.getStatus() != null) {
            sysUserMapper.updateStatus(user.getId(), toUserStatusByInstructorStatus(request.getStatus()));
        }

        InstructorUserRow row = instructorProfileMapper.findDetailById(instructorId);
        List<VehicleDto> vehicles = instructorVehicleMapper.findActiveVehiclesByInstructor(instructorId)
                .stream().map(DtoMapper::toVehicleDto).collect(Collectors.toList());
        return InstructorDetailDto.builder()
                .instructor(DtoMapper.toInstructorDto(row))
                .user(DtoMapper.toUserDto(row))
                .vehicles(vehicles)
                .recentEvaluations(Collections.emptyList())
                .build();
    }

    public PageResponse<InstructorStudentItemDto> queryMyStudents(
            Long instructorUserId,
            Integer learningStatus,
            String keyword,
            Integer pageNo,
            Integer pageSize) {
        InstructorProfileEntity instructorProfile = instructorProfileMapper.findByUserId(instructorUserId);
        if (instructorProfile == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "教练档案不存在");
        }

        int safePageNo = PageQuery.safePageNo(pageNo);
        int safePageSize = PageQuery.safePageSize(pageSize);
        int offset = PageQuery.offset(safePageNo, safePageSize);

        List<InstructorStudentItemDto> list = studentProfileMapper
                .queryByInstructor(instructorProfile.getId(), learningStatus, keyword, offset, safePageSize)
                .stream()
                .map(this::toInstructorStudentItem)
                .collect(Collectors.toList());

        long total = studentProfileMapper.countByInstructor(instructorProfile.getId(), learningStatus, keyword);
        return PageResponse.of(list, safePageNo, safePageSize, total);
    }

    private InstructorListItemDto toInstructorListItem(InstructorUserRow row) {
        InstructorVehicleRow primaryVehicleRow = instructorVehicleMapper.findPrimaryVehicle(row.getInstructorId());
        return InstructorListItemDto.builder()
                .instructor(DtoMapper.toInstructorDto(row))
                .user(DtoMapper.toUserDto(row))
                .primaryVehicle(DtoMapper.toVehicleDto(primaryVehicleRow))
                .build();
    }

    private InstructorStudentItemDto toInstructorStudentItem(StudentUserRow row) {
        StudentTrainingProgressEntity progressEntity = studentTrainingProgressMapper.findByStudentId(row.getStudentId());
        TrainingProgressDto progressDto = DtoMapper.toProgressDto(progressEntity);
        progressDto.setStudentId(row.getStudentId());
        return InstructorStudentItemDto.builder()
                .user(DtoMapper.toUserDto(row))
                .profile(DtoMapper.toStudentDto(row))
                .progress(progressDto)
                .build();
    }

    private void checkCreateInstructorConflict(
            String username,
            String phone,
            String email,
            String instructorNo,
            String idCard) {
        if (sysUserMapper.countByUsername(username) > 0) {
            throw BusinessException.of(ErrorCode.CONFLICT, "用户名已存在");
        }
        if (sysUserMapper.countByPhone(phone) > 0) {
            throw BusinessException.of(ErrorCode.CONFLICT, "手机号已存在");
        }
        if (email != null && !email.isBlank() && sysUserMapper.countByEmail(email) > 0) {
            throw BusinessException.of(ErrorCode.CONFLICT, "邮箱已存在");
        }
        if (instructorProfileMapper.countByInstructorNo(instructorNo) > 0) {
            throw BusinessException.of(ErrorCode.CONFLICT, "教练编号已存在");
        }
        if (instructorProfileMapper.countByIdCard(idCard) > 0) {
            throw BusinessException.of(ErrorCode.CONFLICT, "身份证号已存在");
        }
    }

    private int toUserStatusByInstructorStatus(Integer instructorStatus) {
        if (instructorStatus == null) {
            return 1;
        }
        return instructorStatus == 1 ? 1 : 0;
    }

    private String blankToNull(String text) {
        return text == null || text.isBlank() ? null : text;
    }
}
