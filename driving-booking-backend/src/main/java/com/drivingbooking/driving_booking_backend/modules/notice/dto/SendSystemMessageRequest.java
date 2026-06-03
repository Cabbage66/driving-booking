package com.drivingbooking.driving_booking_backend.modules.notice.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class SendSystemMessageRequest {
    @NotBlank(message = "targetRole不能为空")
    private String targetRole;

    @NotBlank(message = "title不能为空")
    private String title;

    @NotBlank(message = "content不能为空")
    private String content;
}
