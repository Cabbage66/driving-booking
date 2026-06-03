package com.drivingbooking.driving_booking_backend.modules.student.dto;

import java.time.LocalDate;
import lombok.Data;

@Data
public class StudentProfileDto {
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
}
