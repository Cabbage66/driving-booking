package com.drivingbooking.driving_booking_backend.modules.user.dto;

import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class UpdateUserProfileRequest {
    private String realName;

    @Pattern(regexp = "^$|^1[3-9]\\d{9}$", message = "手机号格式错误")
    private String phone;

    private String email;
    private String avatarUrl;
    private Integer gender;
}
