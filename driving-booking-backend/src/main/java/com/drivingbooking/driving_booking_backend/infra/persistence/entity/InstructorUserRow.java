package com.drivingbooking.driving_booking_backend.infra.persistence.entity;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import lombok.Data;

@Data
public class InstructorUserRow {
    private Long instructorId;
    private Long userId;
    private String instructorNo;
    private String idCard;
    private String licenseType;
    private String teachSubject;
    private LocalDate hireDate;
    private Integer experienceYears;
    private String intro;
    private String qualificationDesc;
    private BigDecimal averageRating;
    private Integer totalRatingCount;
    private Integer instructorStatus;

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
