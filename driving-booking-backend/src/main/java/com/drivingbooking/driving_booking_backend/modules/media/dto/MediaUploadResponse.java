package com.drivingbooking.driving_booking_backend.modules.media.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class MediaUploadResponse {
    private String scene;
    private String fileName;
    private String contentType;
    private Long size;
    private String url;
}
