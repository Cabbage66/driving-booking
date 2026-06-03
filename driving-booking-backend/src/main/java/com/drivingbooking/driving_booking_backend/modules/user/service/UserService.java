package com.drivingbooking.driving_booking_backend.modules.user.service;

import com.drivingbooking.driving_booking_backend.common.api.ErrorCode;
import com.drivingbooking.driving_booking_backend.common.api.PageResponse;
import com.drivingbooking.driving_booking_backend.common.exception.BusinessException;
import com.drivingbooking.driving_booking_backend.common.util.DtoMapper;
import com.drivingbooking.driving_booking_backend.common.util.PageQuery;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.SysUserEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.SysUserMapper;
import com.drivingbooking.driving_booking_backend.modules.admin.dto.UpdateUserStatusRequest;
import com.drivingbooking.driving_booking_backend.modules.admin.dto.UserStatusResponse;
import com.drivingbooking.driving_booking_backend.modules.user.dto.ChangePasswordRequest;
import com.drivingbooking.driving_booking_backend.modules.user.dto.UpdateUserProfileRequest;
import com.drivingbooking.driving_booking_backend.modules.user.dto.UserInfoDto;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {
    private final SysUserMapper sysUserMapper;
    private final PasswordEncoder passwordEncoder;

    public UserService(SysUserMapper sysUserMapper, PasswordEncoder passwordEncoder) {
        this.sysUserMapper = sysUserMapper;
        this.passwordEncoder = passwordEncoder;
    }

    public UserInfoDto getCurrentUser(Long userId) {
        SysUserEntity user = mustGetUser(userId);
        return DtoMapper.toUserDto(user);
    }

    @Transactional
    public UserInfoDto updateCurrentUser(Long userId, UpdateUserProfileRequest request) {
        SysUserEntity current = mustGetUser(userId);

        if (request.getPhone() != null && !request.getPhone().isBlank()
                && sysUserMapper.countByPhoneExcludeId(request.getPhone(), userId) > 0) {
            throw BusinessException.of(ErrorCode.CONFLICT, "手机号已存在");
        }
        if (request.getEmail() != null && !request.getEmail().isBlank()
                && sysUserMapper.countByEmailExcludeId(request.getEmail(), userId) > 0) {
            throw BusinessException.of(ErrorCode.CONFLICT, "邮箱已存在");
        }

        SysUserEntity update = new SysUserEntity();
        update.setId(userId);
        update.setRealName(request.getRealName());
        update.setPhone(blankToNull(request.getPhone()));
        update.setEmail(blankToNull(request.getEmail()));
        update.setAvatarUrl(request.getAvatarUrl());
        update.setGender(request.getGender());
        sysUserMapper.updateProfile(update);

        return DtoMapper.toUserDto(mustGetUser(userId));
    }

    @Transactional
    public void changePassword(Long userId, ChangePasswordRequest request) {
        SysUserEntity current = mustGetUser(userId);
        if (!passwordEncoder.matches(request.getOldPassword(), current.getPasswordHash())) {
            throw BusinessException.of(ErrorCode.AUTH_ERROR, "旧密码错误");
        }
        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw BusinessException.of(ErrorCode.VALIDATION_ERROR, "两次新密码不一致");
        }
        if (request.getOldPassword().equals(request.getNewPassword())) {
            throw BusinessException.of(ErrorCode.VALIDATION_ERROR, "新密码不能与旧密码相同");
        }
        sysUserMapper.updatePassword(userId, passwordEncoder.encode(request.getNewPassword()));
    }

    public PageResponse<UserInfoDto> queryUsers(String roleType, Integer status, String keyword, Integer pageNo, Integer pageSize) {
        int safePageNo = PageQuery.safePageNo(pageNo);
        int safePageSize = PageQuery.safePageSize(pageSize);
        int offset = PageQuery.offset(safePageNo, safePageSize);

        List<UserInfoDto> list = sysUserMapper.queryPage(roleType, status, keyword, offset, safePageSize)
                .stream()
                .map(DtoMapper::toUserDto)
                .collect(Collectors.toList());
        long total = sysUserMapper.countPage(roleType, status, keyword);
        return PageResponse.of(list, safePageNo, safePageSize, total);
    }

    @Transactional
    public UserStatusResponse updateUserStatus(Long userId, UpdateUserStatusRequest request) {
        mustGetUser(userId);
        sysUserMapper.updateStatus(userId, request.getStatus());
        return UserStatusResponse.builder()
                .userId(userId)
                .status(request.getStatus())
                .updatedAt(LocalDateTime.now())
                .build();
    }

    private SysUserEntity mustGetUser(Long userId) {
        SysUserEntity user = sysUserMapper.findById(userId);
        if (user == null || (user.getDeletedFlag() != null && user.getDeletedFlag() == 1)) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "用户不存在");
        }
        return user;
    }

    private String blankToNull(String text) {
        return text == null || text.isBlank() ? null : text;
    }
}
