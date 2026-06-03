package com.drivingbooking.driving_booking_backend.modules.notice.dto;

import java.time.LocalDateTime;
import lombok.Data;

@Data
public class NoticeDto {
    private Long id;
    private String title;
    private Integer noticeType;
    private String content;
    private String targetRole;
    private Integer publishStatus;
    private LocalDateTime publishTime;
    private Long publisherId;
    private String publisherName;
}
