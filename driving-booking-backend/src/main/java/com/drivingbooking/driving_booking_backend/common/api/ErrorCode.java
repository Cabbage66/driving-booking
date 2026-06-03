package com.drivingbooking.driving_booking_backend.common.api;

public enum ErrorCode {
    SUCCESS(0, "success"),
    VALIDATION_ERROR(40001, "参数校验失败"),
    AUTH_ERROR(40003, "认证失败或令牌无效"),
    FORBIDDEN(40004, "无权限访问"),
    NOT_FOUND(40401, "资源不存在"),
    CONFLICT(40901, "数据冲突"),
    INVALID_STATE(40902, "状态流转非法"),
    SYSTEM_ERROR(50000, "系统内部错误");

    private final int code;
    private final String defaultMessage;

    ErrorCode(int code, String defaultMessage) {
        this.code = code;
        this.defaultMessage = defaultMessage;
    }

    public int getCode() {
        return code;
    }

    public String getDefaultMessage() {
        return defaultMessage;
    }
}
