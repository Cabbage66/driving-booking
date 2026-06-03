package com.drivingbooking.driving_booking_backend.infra.persistence.entity;

import java.time.LocalDate;
import java.time.LocalDateTime;
import lombok.Data;

@Data
public class StudentUserRow {
    private Long studentId;
    private Long userId;
    private String studentNo;
    private String idCard;
    private LocalDate birthday;
    private String address;
    private String emergencyContact;
    private String emergencyPhone;
    private Integer enrollmentStatus;
    private Integer learningStatus;
    private Integer currentSubject;
    private Long assignedInstructorId;
    private String remark;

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
