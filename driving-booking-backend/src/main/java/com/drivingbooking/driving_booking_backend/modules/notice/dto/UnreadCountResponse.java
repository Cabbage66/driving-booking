package com.drivingbooking.driving_booking_backend.modules.notice.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class UnreadCountResponse {
    private Integer unreadCount;
}
