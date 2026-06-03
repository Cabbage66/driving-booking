package com.drivingbooking.driving_booking_backend.common.exception;

import com.drivingbooking.driving_booking_backend.common.api.ApiResponse;
import com.drivingbooking.driving_booking_backend.common.api.ErrorCode;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;
import java.util.stream.Collectors;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.BindException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ApiResponse<Void>> handleBusiness(BusinessException ex, HttpServletRequest request) {
        return ResponseEntity.ok(ApiResponse.error(ex.getErrorCode(), ex.getMessage(), request.getAttribute("requestId") + ""));
    }

    @ExceptionHandler({MethodArgumentNotValidException.class, BindException.class, ConstraintViolationException.class})
    public ResponseEntity<ApiResponse<Void>> handleValidation(Exception ex, HttpServletRequest request) {
        String message;
        if (ex instanceof MethodArgumentNotValidException manve) {
            message = manve.getBindingResult().getFieldErrors().stream()
                    .map(fe -> fe.getField() + ":" + fe.getDefaultMessage())
                    .collect(Collectors.joining("; "));
        } else if (ex instanceof BindException be) {
            message = be.getBindingResult().getFieldErrors().stream()
                    .map(fe -> fe.getField() + ":" + fe.getDefaultMessage())
                    .collect(Collectors.joining("; "));
        } else {
            message = ex.getMessage();
        }
        return ResponseEntity.ok(ApiResponse.error(ErrorCode.VALIDATION_ERROR, message, request.getAttribute("requestId") + ""));
    }

    @ExceptionHandler({BadCredentialsException.class, AuthenticationException.class})
    public ResponseEntity<ApiResponse<Void>> handleAuth(Exception ex, HttpServletRequest request) {
        return ResponseEntity.ok(ApiResponse.error(ErrorCode.AUTH_ERROR, ex.getMessage(), request.getAttribute("requestId") + ""));
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApiResponse<Void>> handleForbidden(AccessDeniedException ex, HttpServletRequest request) {
        return ResponseEntity.ok(ApiResponse.error(ErrorCode.FORBIDDEN, ex.getMessage(), request.getAttribute("requestId") + ""));
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ApiResponse<Void>> handleMaxUploadSize(MaxUploadSizeExceededException ex, HttpServletRequest request) {
        String message = "上传文件过大，当前默认支持单文件最大 500MB。需要更大文件时可调整 APP_UPLOAD_MAX_FILE_SIZE 和 APP_UPLOAD_MAX_REQUEST_SIZE。";
        return ResponseEntity.ok(ApiResponse.error(ErrorCode.VALIDATION_ERROR, message, request.getAttribute("requestId") + ""));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleException(Exception ex, HttpServletRequest request) {
        log.error("Unhandled exception", ex);
        return ResponseEntity.ok(ApiResponse.error(ErrorCode.SYSTEM_ERROR, ex.getMessage(), request.getAttribute("requestId") + ""));
    }
}
