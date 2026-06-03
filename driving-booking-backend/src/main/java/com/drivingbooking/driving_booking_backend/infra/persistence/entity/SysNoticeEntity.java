package com.drivingbooking.driving_booking_backend.infra.persistence.entity;

import java.time.LocalDateTime;
import lombok.Data;

@Data
public class SysNoticeEntity {
    private Long id;
    private String title;
    private Integer noticeType;
    private String content;
    private String targetRole;
    private Integer publishStatus;
    private LocalDateTime publishTime;
    private Long publisherId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
