package com.drivingbooking.driving_booking_backend.modules.notice.dto;

import java.time.LocalDateTime;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class StreamTokenResponse {
    private String wsUrl;
    private String token;
    private LocalDateTime expireAt;
}
