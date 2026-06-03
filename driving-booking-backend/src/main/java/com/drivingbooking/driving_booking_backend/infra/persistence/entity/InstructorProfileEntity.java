package com.drivingbooking.driving_booking_backend.infra.persistence.entity;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import lombok.Data;

@Data
public class InstructorProfileEntity {
    private Long id;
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
    private Integer status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
