package com.drivingbooking.driving_booking_backend.common.api;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ApiResponse<T> {
    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    private final int code;
    private final String message;
    private final String requestId;
    private final String timestamp;
    private final T data;

    public static <T> ApiResponse<T> success(T data, String requestId) {
        return ApiResponse.<T>builder()
                .code(ErrorCode.SUCCESS.getCode())
                .message(ErrorCode.SUCCESS.getDefaultMessage())
                .requestId(requestId)
                .timestamp(LocalDateTime.now().format(FORMATTER))
                .data(data)
                .build();
    }

    public static <T> ApiResponse<T> error(ErrorCode errorCode, String message, String requestId) {
        return ApiResponse.<T>builder()
                .code(errorCode.getCode())
                .message(message == null || message.isBlank() ? errorCode.getDefaultMessage() : message)
                .requestId(requestId)
                .timestamp(LocalDateTime.now().format(FORMATTER))
                .data(null)
                .build();
    }
}
