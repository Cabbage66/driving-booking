package com.drivingbooking.driving_booking_backend.modules.notice.dto;

import java.time.LocalDateTime;
import lombok.Data;

@Data
public class PublishNoticeRequest {
    private LocalDateTime publishTime;
}
