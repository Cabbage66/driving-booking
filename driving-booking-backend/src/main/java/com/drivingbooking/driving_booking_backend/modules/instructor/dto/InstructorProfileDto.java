package com.drivingbooking.driving_booking_backend.modules.instructor.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import lombok.Data;

@Data
public class InstructorProfileDto {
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
    private Integer status;
}
