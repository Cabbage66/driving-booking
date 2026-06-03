package com.drivingbooking.driving_booking_backend.infra.persistence.entity;

import java.time.LocalDate;
import java.time.LocalDateTime;
import lombok.Data;

@Data
public class StudentProfileEntity {
    private Long id;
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
    private LocalDateTime signupDate;
    private String remark;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
