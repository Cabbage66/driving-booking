package com.drivingbooking.driving_booking_backend.modules.notice.dto;

import lombok.Data;

@Data
public class UpdateNoticeRequest {
    private String title;
    private Integer noticeType;
    private String content;
    private String targetRole;
}
