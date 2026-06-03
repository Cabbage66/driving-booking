package com.drivingbooking.driving_booking_backend.modules.admin.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import lombok.Data;

@Data
public class CreateInstructorRequest {
    @NotBlank
    @Size(min = 4, max = 50)
    private String username;

    @NotBlank
    @Size(min = 6, max = 64)
    private String password;

    @NotBlank
    private String realName;

    @NotBlank
    @Pattern(regexp = "^1[3-9]\\d{9}$", message = "手机号格式错误")
    private String phone;

    private String email;
    private Integer gender;

    @NotBlank
    private String idCard;

    @NotBlank
    private String instructorNo;

    private String licenseType;

    @NotBlank
    private String teachSubject;

    private LocalDate hireDate;
    private Integer experienceYears;
    private String intro;
    private String qualificationDesc;

    @NotNull
    private Integer status;
}
