package com.drivingbooking.driving_booking_backend.modules.admin.dto;

import jakarta.validation.constraints.Pattern;
import java.time.LocalDate;
import lombok.Data;

@Data
public class UpdateInstructorRequest {
    private String realName;

    @Pattern(regexp = "^$|^1[3-9]\\d{9}$", message = "手机号格式错误")
    private String phone;

    private String email;
    private String avatarUrl;
    private Integer gender;
    private String instructorNo;
    private String idCard;
    private String licenseType;
    private String teachSubject;
    private LocalDate hireDate;
    private Integer experienceYears;
    private String intro;
    private String qualificationDesc;
    private Integer status;
}
