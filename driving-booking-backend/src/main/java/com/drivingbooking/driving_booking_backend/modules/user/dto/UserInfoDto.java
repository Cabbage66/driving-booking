package com.drivingbooking.driving_booking_backend.modules.user.dto;

import java.time.LocalDateTime;
import lombok.Data;

@Data
public class UserInfoDto {
    private Long id;
    private String username;
    private String roleType;
    private String realName;
    private String phone;
    private String email;
    private String avatarUrl;
    private Integer gender;
    private Integer status;
    private LocalDateTime lastLoginTime;
}
