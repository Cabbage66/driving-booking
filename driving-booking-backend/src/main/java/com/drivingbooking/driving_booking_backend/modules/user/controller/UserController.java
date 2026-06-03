package com.drivingbooking.driving_booking_backend.modules.user.controller;

import com.drivingbooking.driving_booking_backend.common.api.ApiResponse;
import com.drivingbooking.driving_booking_backend.common.api.PageResponse;
import com.drivingbooking.driving_booking_backend.common.util.RequestContext;
import com.drivingbooking.driving_booking_backend.common.util.SecurityUtil;
import com.drivingbooking.driving_booking_backend.modules.admin.dto.UpdateUserStatusRequest;
import com.drivingbooking.driving_booking_backend.modules.admin.dto.UserStatusResponse;
import com.drivingbooking.driving_booking_backend.modules.user.dto.ChangePasswordRequest;
import com.drivingbooking.driving_booking_backend.modules.user.dto.UpdateUserProfileRequest;
import com.drivingbooking.driving_booking_backend.modules.user.dto.UserInfoDto;
import com.drivingbooking.driving_booking_backend.modules.user.service.UserService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class UserController {
    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PutMapping("/users/me")
    public ApiResponse<UserInfoDto> updateMe(@Valid @RequestBody UpdateUserProfileRequest request) {
        return ApiResponse.success(userService.updateCurrentUser(SecurityUtil.currentUserId(), request), RequestContext.getRequestId());
    }

    @PutMapping("/users/me/password")
    public ApiResponse<Void> changePassword(@Valid @RequestBody ChangePasswordRequest request) {
        userService.changePassword(SecurityUtil.currentUserId(), request);
        return ApiResponse.success(null, RequestContext.getRequestId());
    }

    @GetMapping("/admin/users")
    public ApiResponse<PageResponse<UserInfoDto>> queryUsers(
            @RequestParam(required = false) String roleType,
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false, defaultValue = "1") Integer pageNo,
            @RequestParam(required = false, defaultValue = "20") Integer pageSize) {
        return ApiResponse.success(userService.queryUsers(roleType, status, keyword, pageNo, pageSize), RequestContext.getRequestId());
    }

    @PatchMapping("/admin/users/{userId}/status")
    public ApiResponse<UserStatusResponse> updateUserStatus(
            @PathVariable Long userId,
            @Valid @RequestBody UpdateUserStatusRequest request) {
        return ApiResponse.success(userService.updateUserStatus(userId, request), RequestContext.getRequestId());
    }
}
