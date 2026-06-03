package com.drivingbooking.driving_booking_backend.modules.auth.service;

import com.drivingbooking.driving_booking_backend.common.api.ErrorCode;
import com.drivingbooking.driving_booking_backend.common.exception.BusinessException;
import com.drivingbooking.driving_booking_backend.common.security.CustomUserPrincipal;
import com.drivingbooking.driving_booking_backend.common.security.JwtTokenProvider;
import com.drivingbooking.driving_booking_backend.common.util.DtoMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.AuthRefreshTokenEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.InstructorProfileEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.StudentProfileEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.StudentTrainingProgressEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.SysUserEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.AuthRefreshTokenMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.InstructorProfileMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.StudentProfileMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.StudentTrainingProgressMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.SysUserMapper;
import com.drivingbooking.driving_booking_backend.modules.auth.dto.AuthResponseDto;
import com.drivingbooking.driving_booking_backend.modules.auth.dto.LoginRequest;
import com.drivingbooking.driving_booking_backend.modules.auth.dto.RefreshTokenRequest;
import com.drivingbooking.driving_booking_backend.modules.auth.dto.RegisterStudentRequest;
import io.jsonwebtoken.JwtException;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
public class AuthService {
    private static final DateTimeFormatter STUDENT_NO_TIME = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");

    private final SysUserMapper sysUserMapper;
    private final StudentProfileMapper studentProfileMapper;
    private final StudentTrainingProgressMapper studentTrainingProgressMapper;
    private final InstructorProfileMapper instructorProfileMapper;
    private final AuthRefreshTokenMapper authRefreshTokenMapper;
    private final JwtTokenProvider jwtTokenProvider;
    private final PasswordEncoder passwordEncoder;

    public AuthService(
            SysUserMapper sysUserMapper,
            StudentProfileMapper studentProfileMapper,
            StudentTrainingProgressMapper studentTrainingProgressMapper,
            InstructorProfileMapper instructorProfileMapper,
            AuthRefreshTokenMapper authRefreshTokenMapper,
            JwtTokenProvider jwtTokenProvider,
            PasswordEncoder passwordEncoder) {
        this.sysUserMapper = sysUserMapper;
        this.studentProfileMapper = studentProfileMapper;
        this.studentTrainingProgressMapper = studentTrainingProgressMapper;
        this.instructorProfileMapper = instructorProfileMapper;
        this.authRefreshTokenMapper = authRefreshTokenMapper;
        this.jwtTokenProvider = jwtTokenProvider;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public AuthResponseDto registerStudent(RegisterStudentRequest request) {
        checkUserConflict(request.getUsername(), request.getPhone(), request.getEmail());
        if (studentProfileMapper.countByIdCard(request.getIdCard()) > 0) {
            throw BusinessException.of(ErrorCode.CONFLICT, "身份证号已被注册");
        }

        SysUserEntity user = new SysUserEntity();
        user.setUsername(request.getUsername());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRoleType("student");
        user.setPhone(request.getPhone());
        user.setEmail(blankToNull(request.getEmail()));
        user.setRealName(request.getRealName());
        user.setGender(request.getGender() == null ? 0 : request.getGender());
        user.setStatus(1);
        user.setDeletedFlag(0);
        sysUserMapper.insert(user);

        StudentProfileEntity profile = new StudentProfileEntity();
        profile.setUserId(user.getId());
        profile.setStudentNo(generateStudentNo(user.getId()));
        profile.setIdCard(request.getIdCard());
        profile.setBirthday(request.getBirthday());
        profile.setAddress(request.getAddress());
        profile.setEmergencyContact(request.getEmergencyContact());
        profile.setEmergencyPhone(request.getEmergencyPhone());
        profile.setEnrollmentStatus(0);
        profile.setLearningStatus(1);
        profile.setCurrentSubject(1);
        profile.setRemark(null);
        studentProfileMapper.insert(profile);

        StudentTrainingProgressEntity progress = new StudentTrainingProgressEntity();
        progress.setStudentId(profile.getId());
        progress.setSubjectOneStatus(1);
        progress.setSubjectTwoStatus(0);
        progress.setSubjectThreeStatus(0);
        progress.setSubjectFourStatus(0);
        progress.setSubjectTwoHours(BigDecimal.ZERO);
        progress.setSubjectThreeHours(BigDecimal.ZERO);
        progress.setTotalTrainingHours(BigDecimal.ZERO);
        progress.setLastTrainingTime(null);
        studentTrainingProgressMapper.insert(progress);

        return issueTokenResponse(user, profile, null);
    }

    @Transactional
    public AuthResponseDto login(LoginRequest request) {
        SysUserEntity user = sysUserMapper.findByUsername(request.getUsername());
        if (user == null || (user.getDeletedFlag() != null && user.getDeletedFlag() == 1)) {
            throw BusinessException.of(ErrorCode.AUTH_ERROR, "用户名或密码错误");
        }
        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw BusinessException.of(ErrorCode.AUTH_ERROR, "用户名或密码错误");
        }
        if (user.getStatus() == null || user.getStatus() == 0) {
            throw BusinessException.of(ErrorCode.AUTH_ERROR, "账号已禁用");
        }
        if (user.getStatus() == 2) {
            throw BusinessException.of(ErrorCode.AUTH_ERROR, "账号已锁定");
        }

        sysUserMapper.updateLastLoginTime(user.getId(), LocalDateTime.now());

        StudentProfileEntity studentProfile = null;
        InstructorProfileEntity instructorProfile = null;
        if ("student".equals(user.getRoleType())) {
            studentProfile = studentProfileMapper.findByUserId(user.getId());
        } else if ("instructor".equals(user.getRoleType())) {
            instructorProfile = instructorProfileMapper.findByUserId(user.getId());
        }

        return issueTokenResponse(user, studentProfile, instructorProfile);
    }

    @Transactional
    public AuthResponseDto refreshToken(RefreshTokenRequest request) {
        String refreshToken = request.getRefreshToken();
        try {
            if (!jwtTokenProvider.isRefreshToken(refreshToken)) {
                throw BusinessException.of(ErrorCode.AUTH_ERROR, "refreshToken无效");
            }
        } catch (JwtException | IllegalArgumentException ex) {
            throw BusinessException.of(ErrorCode.AUTH_ERROR, "refreshToken无效");
        }

        AuthRefreshTokenEntity tokenEntity = authRefreshTokenMapper.findByToken(refreshToken);
        if (tokenEntity == null || tokenEntity.getRevoked() == 1 || tokenEntity.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw BusinessException.of(ErrorCode.AUTH_ERROR, "refreshToken已失效");
        }

        Long userId = jwtTokenProvider.getUserId(refreshToken);
        if (!userId.equals(tokenEntity.getUserId())) {
            throw BusinessException.of(ErrorCode.AUTH_ERROR, "refreshToken非法");
        }

        authRefreshTokenMapper.revokeByToken(refreshToken);

        SysUserEntity user = sysUserMapper.findById(userId);
        if (user == null || (user.getDeletedFlag() != null && user.getDeletedFlag() == 1)) {
            throw BusinessException.of(ErrorCode.AUTH_ERROR, "用户不存在");
        }

        StudentProfileEntity studentProfile = null;
        InstructorProfileEntity instructorProfile = null;
        if ("student".equals(user.getRoleType())) {
            studentProfile = studentProfileMapper.findByUserId(user.getId());
        } else if ("instructor".equals(user.getRoleType())) {
            instructorProfile = instructorProfileMapper.findByUserId(user.getId());
        }

        return issueTokenResponse(user, studentProfile, instructorProfile);
    }

    @Transactional
    public void logout(String refreshToken) {
        authRefreshTokenMapper.revokeByToken(refreshToken);
    }

    public AuthResponseDto me(CustomUserPrincipal principal) {
        SysUserEntity user = sysUserMapper.findById(principal.getUserId());
        if (user == null || (user.getDeletedFlag() != null && user.getDeletedFlag() == 1)) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "用户不存在");
        }

        StudentProfileEntity studentProfile = null;
        InstructorProfileEntity instructorProfile = null;
        if ("student".equals(user.getRoleType())) {
            studentProfile = studentProfileMapper.findByUserId(user.getId());
        } else if ("instructor".equals(user.getRoleType())) {
            instructorProfile = instructorProfileMapper.findByUserId(user.getId());
        }

        return AuthResponseDto.builder()
                .user(DtoMapper.toUserDto(user))
                .studentProfile(DtoMapper.toStudentDto(studentProfile))
                .instructorProfile(DtoMapper.toInstructorDto(instructorProfile))
                .build();
    }

    private AuthResponseDto issueTokenResponse(
            SysUserEntity user,
            StudentProfileEntity studentProfile,
            InstructorProfileEntity instructorProfile) {
        authRefreshTokenMapper.revokeAllValidByUser(user.getId(), LocalDateTime.now());

        String accessToken = jwtTokenProvider.createAccessToken(user.getId(), user.getRoleType(), user.getUsername());
        String refreshToken = jwtTokenProvider.createRefreshToken(user.getId());

        AuthRefreshTokenEntity refreshTokenEntity = new AuthRefreshTokenEntity();
        refreshTokenEntity.setUserId(user.getId());
        refreshTokenEntity.setRefreshToken(refreshToken);
        refreshTokenEntity.setExpiresAt(jwtTokenProvider.getExpireAt(refreshToken));
        refreshTokenEntity.setRevoked(0);
        authRefreshTokenMapper.insert(refreshTokenEntity);

        return AuthResponseDto.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .expiresIn(jwtTokenProvider.getAccessExpireSeconds())
                .user(DtoMapper.toUserDto(user))
                .studentProfile(DtoMapper.toStudentDto(studentProfile))
                .instructorProfile(DtoMapper.toInstructorDto(instructorProfile))
                .build();
    }

    private void checkUserConflict(String username, String phone, String email) {
        if (sysUserMapper.countByUsername(username) > 0) {
            throw BusinessException.of(ErrorCode.CONFLICT, "用户名已存在");
        }
        if (sysUserMapper.countByPhone(phone) > 0) {
            throw BusinessException.of(ErrorCode.CONFLICT, "手机号已存在");
        }
        if (email != null && !email.isBlank() && sysUserMapper.countByEmail(email) > 0) {
            throw BusinessException.of(ErrorCode.CONFLICT, "邮箱已存在");
        }
    }

    private String generateStudentNo(Long userId) {
        return "STU" + LocalDateTime.now().format(STUDENT_NO_TIME) + String.format("%04d", userId % 10000);
    }

    private String blankToNull(String text) {
        return text == null || text.isBlank() ? null : text;
    }
}
