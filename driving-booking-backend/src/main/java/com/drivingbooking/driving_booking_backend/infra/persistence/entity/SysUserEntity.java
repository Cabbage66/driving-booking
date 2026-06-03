package com.drivingbooking.driving_booking_backend.infra.persistence.entity;

import java.time.LocalDateTime;
import lombok.Data;

@Data
public class SysUserEntity {
    private Long id;
    private String username;
    private String passwordHash;
    private String roleType;
    private String phone;
    private String email;
    private String avatarUrl;
    private String realName;
    private Integer gender;
    private Integer status;
    private LocalDateTime lastLoginTime;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Integer deletedFlag;
}
