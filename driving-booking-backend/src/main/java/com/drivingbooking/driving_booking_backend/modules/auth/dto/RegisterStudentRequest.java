package com.drivingbooking.driving_booking_backend.modules.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import lombok.Data;

@Data
public class RegisterStudentRequest {
    @NotBlank(message = "username不能为空")
    @Size(min = 4, max = 50, message = "username长度应在4-50")
    private String username;

    @NotBlank(message = "password不能为空")
    @Size(min = 6, max = 64, message = "password长度应在6-64")
    private String password;

    @NotBlank(message = "realName不能为空")
    private String realName;

    @NotBlank(message = "phone不能为空")
    @Pattern(regexp = "^1[3-9]\\d{9}$", message = "手机号格式错误")
    private String phone;

    private String email;
    private Integer gender;

    @NotBlank(message = "idCard不能为空")
    private String idCard;

    private LocalDate birthday;
    private String address;
    private String emergencyContact;
    private String emergencyPhone;
}
