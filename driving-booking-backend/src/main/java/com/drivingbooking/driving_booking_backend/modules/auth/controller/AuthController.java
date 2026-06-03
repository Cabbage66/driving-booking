package com.drivingbooking.driving_booking_backend.modules.auth.controller;

import com.drivingbooking.driving_booking_backend.common.api.ApiResponse;
import com.drivingbooking.driving_booking_backend.common.util.RequestContext;
import com.drivingbooking.driving_booking_backend.common.util.SecurityUtil;
import com.drivingbooking.driving_booking_backend.modules.auth.dto.AuthResponseDto;
import com.drivingbooking.driving_booking_backend.modules.auth.dto.LoginRequest;
import com.drivingbooking.driving_booking_backend.modules.auth.dto.LogoutRequest;
import com.drivingbooking.driving_booking_backend.modules.auth.dto.RefreshTokenRequest;
import com.drivingbooking.driving_booking_backend.modules.auth.dto.RegisterStudentRequest;
import com.drivingbooking.driving_booking_backend.modules.auth.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
public class AuthController {
    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register/student")
    public ApiResponse<AuthResponseDto> registerStudent(@Valid @RequestBody RegisterStudentRequest request) {
        return ApiResponse.success(authService.registerStudent(request), RequestContext.getRequestId());
    }

    @PostMapping("/login")
    public ApiResponse<AuthResponseDto> login(@Valid @RequestBody LoginRequest request) {
        return ApiResponse.success(authService.login(request), RequestContext.getRequestId());
    }

    @PostMapping("/refresh-token")
    public ApiResponse<AuthResponseDto> refreshToken(@Valid @RequestBody RefreshTokenRequest request) {
        return ApiResponse.success(authService.refreshToken(request), RequestContext.getRequestId());
    }

    @PostMapping("/logout")
    public ApiResponse<Void> logout(@Valid @RequestBody LogoutRequest request) {
        authService.logout(request.getRefreshToken());
        return ApiResponse.success(null, RequestContext.getRequestId());
    }

    @GetMapping("/me")
    public ApiResponse<AuthResponseDto> me() {
        return ApiResponse.success(authService.me(SecurityUtil.currentPrincipal()), RequestContext.getRequestId());
    }
}
