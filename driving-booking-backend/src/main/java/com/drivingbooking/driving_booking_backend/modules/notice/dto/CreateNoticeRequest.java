package com.drivingbooking.driving_booking_backend.modules.notice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateNoticeRequest {
    @NotBlank
    private String title;

    @NotNull
    private Integer noticeType;

    @NotBlank
    private String content;

    @NotBlank
    private String targetRole;

    private Integer publishStatus;
}
