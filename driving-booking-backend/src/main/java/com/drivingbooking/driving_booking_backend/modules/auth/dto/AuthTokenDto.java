package com.drivingbooking.driving_booking_backend.modules.auth.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AuthTokenDto {
    private String accessToken;
    private String refreshToken;
    private Long expiresIn;
}
