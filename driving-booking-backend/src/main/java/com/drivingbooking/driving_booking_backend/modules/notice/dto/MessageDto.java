package com.drivingbooking.driving_booking_backend.modules.notice.dto;

import java.time.LocalDateTime;
import lombok.Data;

@Data
public class MessageDto {
    private Long id;
    private Long userId;
    private Integer messageType;
    private String title;
    private String content;
    private Long businessId;
    private Integer isRead;
    private LocalDateTime sendTime;
    private LocalDateTime readTime;
}
