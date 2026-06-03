package com.drivingbooking.driving_booking_backend.modules.notice.controller;

import com.drivingbooking.driving_booking_backend.common.api.ApiResponse;
import com.drivingbooking.driving_booking_backend.common.api.PageResponse;
import com.drivingbooking.driving_booking_backend.common.util.RequestContext;
import com.drivingbooking.driving_booking_backend.common.util.SecurityUtil;
import com.drivingbooking.driving_booking_backend.modules.notice.dto.CreateNoticeRequest;
import com.drivingbooking.driving_booking_backend.modules.notice.dto.MarkMessagesReadRequest;
import com.drivingbooking.driving_booking_backend.modules.notice.dto.MarkMessagesReadResponse;
import com.drivingbooking.driving_booking_backend.modules.notice.dto.MessageDto;
import com.drivingbooking.driving_booking_backend.modules.notice.dto.NoticeActionResponse;
import com.drivingbooking.driving_booking_backend.modules.notice.dto.NoticeDto;
import com.drivingbooking.driving_booking_backend.modules.notice.dto.PublishNoticeRequest;
import com.drivingbooking.driving_booking_backend.modules.notice.dto.RevokeNoticeRequest;
import com.drivingbooking.driving_booking_backend.modules.notice.dto.SendSystemMessageRequest;
import com.drivingbooking.driving_booking_backend.modules.notice.dto.SendSystemMessageResponse;
import com.drivingbooking.driving_booking_backend.modules.notice.dto.StreamTokenResponse;
import com.drivingbooking.driving_booking_backend.modules.notice.dto.UnreadCountResponse;
import com.drivingbooking.driving_booking_backend.modules.notice.dto.UpdateNoticeRequest;
import com.drivingbooking.driving_booking_backend.modules.notice.service.NoticeService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class NoticeController {
    private final NoticeService noticeService;

    public NoticeController(NoticeService noticeService) {
        this.noticeService = noticeService;
    }

    @GetMapping("/notices")
    public ApiResponse<PageResponse<NoticeDto>> notices(
            @RequestParam(required = false) Integer noticeType,
            @RequestParam(required = false, defaultValue = "1") Integer pageNo,
            @RequestParam(required = false, defaultValue = "20") Integer pageSize) {
        return ApiResponse.success(
                noticeService.queryNotices(noticeType, SecurityUtil.currentRoleType(), pageNo, pageSize),
                RequestContext.getRequestId());
    }

    @GetMapping("/notices/{id}")
    public ApiResponse<NoticeDto> noticeDetail(@PathVariable Long id) {
        return ApiResponse.success(
                noticeService.noticeDetail(id, SecurityUtil.currentRoleType(), false),
                RequestContext.getRequestId());
    }

    @GetMapping("/admin/notices")
    public ApiResponse<PageResponse<NoticeDto>> adminNotices(
            @RequestParam(required = false) Integer publishStatus,
            @RequestParam(required = false) String targetRole,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false, defaultValue = "1") Integer pageNo,
            @RequestParam(required = false, defaultValue = "20") Integer pageSize) {
        return ApiResponse.success(
                noticeService.queryAdminNotices(publishStatus, targetRole, keyword, pageNo, pageSize),
                RequestContext.getRequestId());
    }

    @PostMapping("/admin/notices")
    public ApiResponse<NoticeDto> createNotice(@Valid @RequestBody CreateNoticeRequest request) {
        return ApiResponse.success(
                noticeService.createNotice(SecurityUtil.currentUserId(), request),
                RequestContext.getRequestId());
    }

    @PutMapping("/admin/notices/{id}")
    public ApiResponse<NoticeDto> updateNotice(
            @PathVariable Long id,
            @Valid @RequestBody UpdateNoticeRequest request) {
        return ApiResponse.success(noticeService.updateNotice(id, request), RequestContext.getRequestId());
    }

    @PostMapping("/admin/notices/{id}/publish")
    public ApiResponse<NoticeActionResponse> publishNotice(
            @PathVariable Long id,
            @RequestBody(required = false) PublishNoticeRequest request) {
        return ApiResponse.success(
                noticeService.publishNotice(id, request == null ? null : request.getPublishTime()),
                RequestContext.getRequestId());
    }

    @PostMapping("/admin/notices/{id}/revoke")
    public ApiResponse<NoticeActionResponse> revokeNotice(
            @PathVariable Long id,
            @RequestBody(required = false) RevokeNoticeRequest request) {
        return ApiResponse.success(noticeService.revokeNotice(id), RequestContext.getRequestId());
    }

    @PostMapping("/admin/messages/send")
    public ApiResponse<SendSystemMessageResponse> sendSystemMessage(@Valid @RequestBody SendSystemMessageRequest request) {
        return ApiResponse.success(
                noticeService.sendSystemMessage(request.getTargetRole(), request.getTitle(), request.getContent()),
                RequestContext.getRequestId());
    }

    @GetMapping("/messages")
    public ApiResponse<PageResponse<MessageDto>> messages(
            @RequestParam(required = false) Integer messageType,
            @RequestParam(required = false) Integer isRead,
            @RequestParam(required = false, defaultValue = "1") Integer pageNo,
            @RequestParam(required = false, defaultValue = "20") Integer pageSize) {
        return ApiResponse.success(
                noticeService.queryMessages(SecurityUtil.currentUserId(), messageType, isRead, pageNo, pageSize),
                RequestContext.getRequestId());
    }

    @GetMapping("/messages/unread-count")
    public ApiResponse<UnreadCountResponse> unreadCount() {
        return ApiResponse.success(noticeService.unreadCount(SecurityUtil.currentUserId()), RequestContext.getRequestId());
    }

    @PostMapping("/messages/read")
    public ApiResponse<MarkMessagesReadResponse> markRead(@Valid @RequestBody MarkMessagesReadRequest request) {
        return ApiResponse.success(
                noticeService.markRead(SecurityUtil.currentUserId(), request.getMessageIds()),
                RequestContext.getRequestId());
    }

    @GetMapping("/messages/stream-token")
    public ApiResponse<StreamTokenResponse> streamToken() {
        return ApiResponse.success(noticeService.streamToken(), RequestContext.getRequestId());
    }
}
