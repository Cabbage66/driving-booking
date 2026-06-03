package com.drivingbooking.driving_booking_backend.modules.notice.dto;

import java.time.LocalDateTime;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class NoticeActionResponse {
    private Long noticeId;
    private Integer publishStatus;
    private LocalDateTime publishTime;
    private LocalDateTime revokedAt;
    private Integer pushedUserCount;
}
