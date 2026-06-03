package com.drivingbooking.driving_booking_backend.modules.notice.service;

import com.drivingbooking.driving_booking_backend.common.api.ErrorCode;
import com.drivingbooking.driving_booking_backend.common.api.PageResponse;
import com.drivingbooking.driving_booking_backend.common.exception.BusinessException;
import com.drivingbooking.driving_booking_backend.common.util.PageQuery;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.SysMessageEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.SysNoticeEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.SysNoticeViewRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.SysMessageMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.SysNoticeMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.SysUserMapper;
import com.drivingbooking.driving_booking_backend.modules.notice.dto.CreateNoticeRequest;
import com.drivingbooking.driving_booking_backend.modules.notice.dto.MarkMessagesReadResponse;
import com.drivingbooking.driving_booking_backend.modules.notice.dto.MessageDto;
import com.drivingbooking.driving_booking_backend.modules.notice.dto.NoticeActionResponse;
import com.drivingbooking.driving_booking_backend.modules.notice.dto.NoticeDto;
import com.drivingbooking.driving_booking_backend.modules.notice.dto.SendSystemMessageResponse;
import com.drivingbooking.driving_booking_backend.modules.notice.dto.StreamTokenResponse;
import com.drivingbooking.driving_booking_backend.modules.notice.dto.UnreadCountResponse;
import com.drivingbooking.driving_booking_backend.modules.notice.dto.UpdateNoticeRequest;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NoticeService {
    private static final int NOTICE_DRAFT = 0;
    private static final int NOTICE_PUBLISHED = 1;
    private static final int NOTICE_REVOKED = 2;
    private static final int MESSAGE_NOTICE = 1;

    private final SysNoticeMapper sysNoticeMapper;
    private final SysMessageMapper sysMessageMapper;
    private final SysUserMapper sysUserMapper;

    public NoticeService(
            SysNoticeMapper sysNoticeMapper,
            SysMessageMapper sysMessageMapper,
            SysUserMapper sysUserMapper) {
        this.sysNoticeMapper = sysNoticeMapper;
        this.sysMessageMapper = sysMessageMapper;
        this.sysUserMapper = sysUserMapper;
    }

    public PageResponse<NoticeDto> queryNotices(
            Integer noticeType,
            String roleType,
            Integer pageNo,
            Integer pageSize) {
        int safePageNo = PageQuery.safePageNo(pageNo);
        int safePageSize = PageQuery.safePageSize(pageSize);
        int offset = PageQuery.offset(safePageNo, safePageSize);
        List<NoticeDto> list = sysNoticeMapper
                .queryPublishedPage(noticeType, roleType, offset, safePageSize)
                .stream()
                .map(this::toNoticeDto)
                .collect(Collectors.toList());
        long total = sysNoticeMapper.countPublishedPage(noticeType, roleType);
        return PageResponse.of(list, safePageNo, safePageSize, total);
    }

    public NoticeDto noticeDetail(Long id, String roleType, boolean adminView) {
        SysNoticeViewRow row = sysNoticeMapper.findViewById(id);
        if (row == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "公告不存在");
        }
        if (!adminView) {
            if (row.getPublishStatus() == null || row.getPublishStatus() != NOTICE_PUBLISHED) {
                throw BusinessException.of(ErrorCode.NOT_FOUND, "公告不存在");
            }
            if (!"all".equals(row.getTargetRole()) && !row.getTargetRole().equals(roleType)) {
                throw BusinessException.of(ErrorCode.FORBIDDEN, "无权限查看该公告");
            }
        }
        return toNoticeDto(row);
    }

    public PageResponse<NoticeDto> queryAdminNotices(
            Integer publishStatus,
            String targetRole,
            String keyword,
            Integer pageNo,
            Integer pageSize) {
        int safePageNo = PageQuery.safePageNo(pageNo);
        int safePageSize = PageQuery.safePageSize(pageSize);
        int offset = PageQuery.offset(safePageNo, safePageSize);
        List<NoticeDto> list = sysNoticeMapper
                .queryAdminPage(publishStatus, targetRole, keyword, offset, safePageSize)
                .stream()
                .map(this::toNoticeDto)
                .collect(Collectors.toList());
        long total = sysNoticeMapper.countAdminPage(publishStatus, targetRole, keyword);
        return PageResponse.of(list, safePageNo, safePageSize, total);
    }

    @Transactional
    public NoticeDto createNotice(Long adminUserId, CreateNoticeRequest request) {
        SysNoticeEntity entity = new SysNoticeEntity();
        entity.setTitle(request.getTitle());
        entity.setNoticeType(request.getNoticeType());
        entity.setContent(request.getContent());
        entity.setTargetRole(request.getTargetRole());
        entity.setPublishStatus(request.getPublishStatus() == null ? NOTICE_DRAFT : request.getPublishStatus());
        entity.setPublishTime(entity.getPublishStatus() == NOTICE_PUBLISHED ? LocalDateTime.now() : null);
        entity.setPublisherId(adminUserId);
        sysNoticeMapper.insert(entity);
        return noticeDetail(entity.getId(), "admin", true);
    }

    @Transactional
    public NoticeDto updateNotice(Long id, UpdateNoticeRequest request) {
        SysNoticeEntity current = sysNoticeMapper.findById(id);
        if (current == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "公告不存在");
        }
        SysNoticeEntity update = new SysNoticeEntity();
        update.setId(id);
        update.setTitle(request.getTitle());
        update.setNoticeType(request.getNoticeType());
        update.setContent(request.getContent());
        update.setTargetRole(request.getTargetRole());
        sysNoticeMapper.update(update);
        return noticeDetail(id, "admin", true);
    }

    @Transactional
    public NoticeActionResponse publishNotice(Long id, LocalDateTime publishTime) {
        SysNoticeEntity current = sysNoticeMapper.findById(id);
        if (current == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "公告不存在");
        }
        LocalDateTime now = publishTime == null ? LocalDateTime.now() : publishTime;
        SysNoticeEntity update = new SysNoticeEntity();
        update.setId(id);
        update.setPublishStatus(NOTICE_PUBLISHED);
        update.setPublishTime(now);
        sysNoticeMapper.update(update);

        List<Long> targetUsers = resolveTargetUserIds(current.getTargetRole());
        for (Long userId : targetUsers) {
            SysMessageEntity message = new SysMessageEntity();
            message.setUserId(userId);
            message.setMessageType(MESSAGE_NOTICE);
            message.setTitle(current.getTitle());
            message.setContent(current.getContent());
            message.setBusinessId(id);
            message.setIsRead(0);
            message.setSendTime(now);
            sysMessageMapper.insert(message);
        }

        return NoticeActionResponse.builder()
                .noticeId(id)
                .publishStatus(NOTICE_PUBLISHED)
                .publishTime(now)
                .pushedUserCount(targetUsers.size())
                .build();
    }

    @Transactional
    public NoticeActionResponse revokeNotice(Long id) {
        SysNoticeEntity current = sysNoticeMapper.findById(id);
        if (current == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "公告不存在");
        }
        SysNoticeEntity update = new SysNoticeEntity();
        update.setId(id);
        update.setPublishStatus(NOTICE_REVOKED);
        sysNoticeMapper.update(update);
        return NoticeActionResponse.builder()
                .noticeId(id)
                .publishStatus(NOTICE_REVOKED)
                .revokedAt(LocalDateTime.now())
                .build();
    }

    @Transactional
    public SendSystemMessageResponse sendSystemMessage(String targetRole, String title, String content) {
        String normalizedRole = targetRole == null ? null : targetRole.trim().toLowerCase();
        LocalDateTime now = LocalDateTime.now();
        List<Long> targetUsers = resolveTargetUserIds(normalizedRole);
        for (Long userId : targetUsers) {
            SysMessageEntity message = new SysMessageEntity();
            message.setUserId(userId);
            message.setMessageType(MESSAGE_NOTICE);
            message.setTitle(title);
            message.setContent(content);
            message.setBusinessId(null);
            message.setIsRead(0);
            message.setSendTime(now);
            sysMessageMapper.insert(message);
        }
        return SendSystemMessageResponse.builder()
                .targetRole(normalizedRole)
                .pushedUserCount(targetUsers.size())
                .sentAt(now)
                .build();
    }

    public PageResponse<MessageDto> queryMessages(
            Long userId,
            Integer messageType,
            Integer isRead,
            Integer pageNo,
            Integer pageSize) {
        int safePageNo = PageQuery.safePageNo(pageNo);
        int safePageSize = PageQuery.safePageSize(pageSize);
        int offset = PageQuery.offset(safePageNo, safePageSize);
        List<MessageDto> list = sysMessageMapper
                .queryPage(userId, messageType, isRead, offset, safePageSize)
                .stream()
                .map(this::toMessageDto)
                .collect(Collectors.toList());
        long total = sysMessageMapper.countPage(userId, messageType, isRead);
        return PageResponse.of(list, safePageNo, safePageSize, total);
    }

    public UnreadCountResponse unreadCount(Long userId) {
        return UnreadCountResponse.builder()
                .unreadCount(sysMessageMapper.countUnread(userId))
                .build();
    }

    @Transactional
    public MarkMessagesReadResponse markRead(Long userId, List<Long> messageIds) {
        LocalDateTime now = LocalDateTime.now();
        int updated = sysMessageMapper.markRead(userId, messageIds, now);
        return MarkMessagesReadResponse.builder()
                .updatedCount(updated)
                .readTime(now)
                .build();
    }

    public StreamTokenResponse streamToken() {
        return StreamTokenResponse.builder()
                .wsUrl("wss://driving-booking.local/ws")
                .token(UUID.randomUUID().toString().replace("-", ""))
                .expireAt(LocalDateTime.now().plusHours(2))
                .build();
    }

    private List<Long> resolveTargetUserIds(String targetRole) {
        if (targetRole == null || "all".equals(targetRole)) {
            return sysUserMapper.findActiveUserIdsByRole(null);
        }
        return sysUserMapper.findActiveUserIdsByRole(targetRole);
    }

    private NoticeDto toNoticeDto(SysNoticeViewRow row) {
        NoticeDto dto = new NoticeDto();
        dto.setId(row.getId());
        dto.setTitle(row.getTitle());
        dto.setNoticeType(row.getNoticeType());
        dto.setContent(row.getContent());
        dto.setTargetRole(row.getTargetRole());
        dto.setPublishStatus(row.getPublishStatus());
        dto.setPublishTime(row.getPublishTime());
        dto.setPublisherId(row.getPublisherId());
        dto.setPublisherName(row.getPublisherName());
        return dto;
    }

    private MessageDto toMessageDto(SysMessageEntity entity) {
        MessageDto dto = new MessageDto();
        dto.setId(entity.getId());
        dto.setUserId(entity.getUserId());
        dto.setMessageType(entity.getMessageType());
        dto.setTitle(entity.getTitle());
        dto.setContent(entity.getContent());
        dto.setBusinessId(entity.getBusinessId());
        dto.setIsRead(entity.getIsRead());
        dto.setSendTime(entity.getSendTime());
        dto.setReadTime(entity.getReadTime());
        return dto;
    }
}
