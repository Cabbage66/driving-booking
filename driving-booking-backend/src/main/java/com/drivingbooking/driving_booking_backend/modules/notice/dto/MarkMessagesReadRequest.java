package com.drivingbooking.driving_booking_backend.modules.notice.dto;

import jakarta.validation.constraints.NotEmpty;
import java.util.List;
import lombok.Data;

@Data
public class MarkMessagesReadRequest {
    @NotEmpty
    private List<Long> messageIds;
}
