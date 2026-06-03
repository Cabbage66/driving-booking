package com.drivingbooking.driving_booking_backend.modules.appointment.service;

import com.drivingbooking.driving_booking_backend.common.api.ErrorCode;
import com.drivingbooking.driving_booking_backend.common.api.PageResponse;
import com.drivingbooking.driving_booking_backend.common.exception.BusinessException;
import com.drivingbooking.driving_booking_backend.common.util.DtoMapper;
import com.drivingbooking.driving_booking_backend.common.util.PageQuery;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.AppointmentOpLogEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.AppointmentViewRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.InstructorProfileEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.InstructorScheduleEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.StudentProfileEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.TrainingAppointmentEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.AppointmentOpLogMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.InstructorProfileMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.InstructorScheduleMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.StudentProfileMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.TrainingAppointmentMapper;
import com.drivingbooking.driving_booking_backend.modules.appointment.dto.AppointmentActionResponse;
import com.drivingbooking.driving_booking_backend.modules.appointment.dto.AppointmentDto;
import com.drivingbooking.driving_booking_backend.modules.appointment.dto.CreateAppointmentRequest;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AppointmentService {
    private static final DateTimeFormatter APPOINTMENT_NO_TIME = DateTimeFormatter.ofPattern("yyyyMMddHHmmssSSS");

    private static final int ENROLLMENT_APPROVED = 1;

    private static final int SCHEDULE_AVAILABLE = 1;
    private static final int SCHEDULE_FULL = 2;
    private static final int SCHEDULE_CLOSED = 3;
    private static final int SCHEDULE_FROZEN = 4;

    private static final int APPOINTMENT_PENDING = 1;
    private static final int APPOINTMENT_CONFIRMED = 2;
    private static final int APPOINTMENT_COMPLETED = 3;
    private static final int APPOINTMENT_CANCELED = 4;
    private static final int APPOINTMENT_REJECTED = 5;

    private static final int CONFIRM_TYPE_AUTO = 1;
    private static final int CONFIRM_TYPE_MANUAL = 2;

    private static final int CANCEL_BY_STUDENT = 1;
    private static final int CANCEL_BY_INSTRUCTOR = 2;
    private static final int CANCEL_BY_ADMIN = 3;

    private static final int STUDENT_CANCEL_LIMIT_HOURS = 4;

    private final StudentProfileMapper studentProfileMapper;
    private final InstructorProfileMapper instructorProfileMapper;
    private final InstructorScheduleMapper instructorScheduleMapper;
    private final TrainingAppointmentMapper trainingAppointmentMapper;
    private final AppointmentOpLogMapper appointmentOpLogMapper;

    public AppointmentService(
            StudentProfileMapper studentProfileMapper,
            InstructorProfileMapper instructorProfileMapper,
            InstructorScheduleMapper instructorScheduleMapper,
            TrainingAppointmentMapper trainingAppointmentMapper,
            AppointmentOpLogMapper appointmentOpLogMapper) {
        this.studentProfileMapper = studentProfileMapper;
        this.instructorProfileMapper = instructorProfileMapper;
        this.instructorScheduleMapper = instructorScheduleMapper;
        this.trainingAppointmentMapper = trainingAppointmentMapper;
        this.appointmentOpLogMapper = appointmentOpLogMapper;
    }

    @Transactional
    public AppointmentDto createAppointment(Long studentUserId, CreateAppointmentRequest request) {
        StudentProfileEntity student = mustGetStudentByUserId(studentUserId);
        if (student.getEnrollmentStatus() == null || student.getEnrollmentStatus() != ENROLLMENT_APPROVED) {
            throw BusinessException.of(ErrorCode.INVALID_STATE, "学员审核通过后才可预约");
        }
        if (student.getAssignedInstructorId() == null) {
            throw BusinessException.of(ErrorCode.INVALID_STATE, "请先分配教练后再预约");
        }

        InstructorScheduleEntity schedule = instructorScheduleMapper.findByIdForUpdate(request.getScheduleId());
        if (schedule == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "排班不存在");
        }
        if (!student.getAssignedInstructorId().equals(schedule.getInstructorId())) {
            throw BusinessException.of(ErrorCode.FORBIDDEN, "仅允许预约已分配教练的排班");
        }
        if (schedule.getScheduleStatus() != SCHEDULE_AVAILABLE) {
            throw BusinessException.of(ErrorCode.INVALID_STATE, "该排班当前不可预约");
        }
        if (!schedule.getStartTime().isAfter(LocalDateTime.now())) {
            throw BusinessException.of(ErrorCode.INVALID_STATE, "只能预约未来时段");
        }
        if (schedule.getReservedCount() >= schedule.getMaxStudentCount()) {
            throw BusinessException.of(ErrorCode.CONFLICT, "排班预约名额已满");
        }

        long overlapCount = trainingAppointmentMapper.countStudentOverlap(
                student.getId(), schedule.getStartTime(), schedule.getEndTime());
        if (overlapCount > 0) {
            throw BusinessException.of(ErrorCode.CONFLICT, "同一时段已存在有效预约");
        }

        LocalDateTime now = LocalDateTime.now();
        TrainingAppointmentEntity entity = new TrainingAppointmentEntity();
        entity.setAppointmentNo(generateAppointmentNo());
        entity.setStudentId(student.getId());
        entity.setInstructorId(schedule.getInstructorId());
        entity.setVehicleId(schedule.getVehicleId());
        entity.setScheduleId(schedule.getId());
        entity.setSubjectType(schedule.getSubjectType());
        entity.setAppointmentDate(schedule.getScheduleDate());
        entity.setStartTime(schedule.getStartTime());
        entity.setEndTime(schedule.getEndTime());
        if (schedule.getAutoConfirm() != null && schedule.getAutoConfirm() == 1) {
            entity.setStatus(APPOINTMENT_CONFIRMED);
            entity.setConfirmType(CONFIRM_TYPE_AUTO);
            entity.setConfirmTime(now);
        } else {
            entity.setStatus(APPOINTMENT_PENDING);
            entity.setConfirmType(CONFIRM_TYPE_MANUAL);
            entity.setConfirmTime(null);
        }
        trainingAppointmentMapper.insert(entity);

        reserveScheduleSlot(schedule);
        writeOpLog(entity.getId(), studentUserId, "CREATE", null, entity.getStatus(), request.getRemark());
        return mustGetAppointmentDto(entity.getId());
    }

    public PageResponse<AppointmentDto> queryMyAppointments(
            Long studentUserId,
            Integer status,
            LocalDate dateFrom,
            LocalDate dateTo,
            Integer pageNo,
            Integer pageSize) {
        StudentProfileEntity student = mustGetStudentByUserId(studentUserId);
        int safePageNo = PageQuery.safePageNo(pageNo);
        int safePageSize = PageQuery.safePageSize(pageSize);
        int offset = PageQuery.offset(safePageNo, safePageSize);

        List<AppointmentDto> list = trainingAppointmentMapper
                .queryByStudent(student.getId(), status, dateFrom, dateTo, offset, safePageSize)
                .stream()
                .map(DtoMapper::toAppointmentDto)
                .collect(Collectors.toList());
        long total = trainingAppointmentMapper.countByStudent(student.getId(), status, dateFrom, dateTo);
        return PageResponse.of(list, safePageNo, safePageSize, total);
    }

    public PageResponse<AppointmentDto> queryInstructorAppointments(
            Long instructorUserId,
            Integer status,
            LocalDate dateFrom,
            LocalDate dateTo,
            Integer pageNo,
            Integer pageSize) {
        InstructorProfileEntity instructor = mustGetInstructorByUserId(instructorUserId);
        int safePageNo = PageQuery.safePageNo(pageNo);
        int safePageSize = PageQuery.safePageSize(pageSize);
        int offset = PageQuery.offset(safePageNo, safePageSize);

        List<AppointmentDto> list = trainingAppointmentMapper
                .queryByInstructor(instructor.getId(), status, dateFrom, dateTo, offset, safePageSize)
                .stream()
                .map(DtoMapper::toAppointmentDto)
                .collect(Collectors.toList());
        long total = trainingAppointmentMapper.countByInstructor(instructor.getId(), status, dateFrom, dateTo);
        return PageResponse.of(list, safePageNo, safePageSize, total);
    }

    @Transactional
    public AppointmentActionResponse approveAppointment(Long instructorUserId, Long appointmentId, String remark) {
        InstructorProfileEntity instructor = mustGetInstructorByUserId(instructorUserId);
        TrainingAppointmentEntity appointment = mustGetInstructorPendingAppointment(appointmentId, instructor.getId());

        LocalDateTime now = LocalDateTime.now();
        trainingAppointmentMapper.updateConfirm(appointmentId, APPOINTMENT_CONFIRMED, now);
        writeOpLog(appointmentId, instructorUserId, "APPROVE", appointment.getStatus(), APPOINTMENT_CONFIRMED, remark);

        return AppointmentActionResponse.builder()
                .appointmentId(appointmentId)
                .status(APPOINTMENT_CONFIRMED)
                .confirmTime(now)
                .actionTime(now)
                .build();
    }

    @Transactional
    public AppointmentActionResponse rejectAppointment(Long instructorUserId, Long appointmentId, String reason) {
        InstructorProfileEntity instructor = mustGetInstructorByUserId(instructorUserId);
        TrainingAppointmentEntity appointment = mustGetInstructorPendingAppointment(appointmentId, instructor.getId());

        LocalDateTime now = LocalDateTime.now();
        trainingAppointmentMapper.updateCancelOrReject(
                appointmentId, APPOINTMENT_REJECTED, now, CANCEL_BY_INSTRUCTOR, reason);
        releaseScheduleSlot(appointment.getScheduleId());
        writeOpLog(appointmentId, instructorUserId, "REJECT", appointment.getStatus(), APPOINTMENT_REJECTED, reason);

        return AppointmentActionResponse.builder()
                .appointmentId(appointmentId)
                .status(APPOINTMENT_REJECTED)
                .reason(reason)
                .cancelBy(CANCEL_BY_INSTRUCTOR)
                .cancelTime(now)
                .actionTime(now)
                .build();
    }

    @Transactional
    public AppointmentActionResponse cancelAppointment(Long operatorUserId, String roleType, Long appointmentId, String reason) {
        TrainingAppointmentEntity appointment = trainingAppointmentMapper.findByIdForUpdate(appointmentId);
        if (appointment == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "预约不存在");
        }
        if (appointment.getStatus() != APPOINTMENT_PENDING && appointment.getStatus() != APPOINTMENT_CONFIRMED) {
            throw BusinessException.of(ErrorCode.INVALID_STATE, "当前预约状态不可取消");
        }

        int cancelBy;
        if ("student".equals(roleType)) {
            StudentProfileEntity student = mustGetStudentByUserId(operatorUserId);
            if (!student.getId().equals(appointment.getStudentId())) {
                throw BusinessException.of(ErrorCode.FORBIDDEN, "无权取消该预约");
            }
            if (appointment.getStatus() == APPOINTMENT_CONFIRMED
                    && LocalDateTime.now().isAfter(appointment.getStartTime().minusHours(STUDENT_CANCEL_LIMIT_HOURS))) {
                throw BusinessException.of(ErrorCode.INVALID_STATE, "开课前4小时内不允许学员取消");
            }
            cancelBy = CANCEL_BY_STUDENT;
        } else if ("instructor".equals(roleType)) {
            InstructorProfileEntity instructor = mustGetInstructorByUserId(operatorUserId);
            if (!instructor.getId().equals(appointment.getInstructorId())) {
                throw BusinessException.of(ErrorCode.FORBIDDEN, "无权取消该预约");
            }
            cancelBy = CANCEL_BY_INSTRUCTOR;
        } else {
            throw BusinessException.of(ErrorCode.FORBIDDEN, "无权限取消该预约");
        }

        LocalDateTime now = LocalDateTime.now();
        trainingAppointmentMapper.updateCancelOrReject(appointmentId, APPOINTMENT_CANCELED, now, cancelBy, reason);
        releaseScheduleSlot(appointment.getScheduleId());
        writeOpLog(appointmentId, operatorUserId, "CANCEL", appointment.getStatus(), APPOINTMENT_CANCELED, reason);

        return AppointmentActionResponse.builder()
                .appointmentId(appointmentId)
                .status(APPOINTMENT_CANCELED)
                .reason(reason)
                .cancelBy(cancelBy)
                .cancelTime(now)
                .actionTime(now)
                .build();
    }

    @Transactional
    public AppointmentActionResponse forceCancelByAdmin(Long adminUserId, Long appointmentId, String reason) {
        TrainingAppointmentEntity appointment = trainingAppointmentMapper.findByIdForUpdate(appointmentId);
        if (appointment == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "预约不存在");
        }
        if (appointment.getStatus() != APPOINTMENT_PENDING && appointment.getStatus() != APPOINTMENT_CONFIRMED) {
            throw BusinessException.of(ErrorCode.INVALID_STATE, "当前预约状态不可强制取消");
        }

        LocalDateTime now = LocalDateTime.now();
        trainingAppointmentMapper.updateCancelOrReject(appointmentId, APPOINTMENT_CANCELED, now, CANCEL_BY_ADMIN, reason);
        releaseScheduleSlot(appointment.getScheduleId());
        writeOpLog(appointmentId, adminUserId, "FORCE_CANCEL", appointment.getStatus(), APPOINTMENT_CANCELED, reason);

        return AppointmentActionResponse.builder()
                .appointmentId(appointmentId)
                .status(APPOINTMENT_CANCELED)
                .reason(reason)
                .cancelBy(CANCEL_BY_ADMIN)
                .cancelTime(now)
                .actionTime(now)
                .build();
    }

    private StudentProfileEntity mustGetStudentByUserId(Long userId) {
        StudentProfileEntity student = studentProfileMapper.findByUserId(userId);
        if (student == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "学员档案不存在");
        }
        return student;
    }

    private InstructorProfileEntity mustGetInstructorByUserId(Long userId) {
        InstructorProfileEntity instructor = instructorProfileMapper.findByUserId(userId);
        if (instructor == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "教练档案不存在");
        }
        return instructor;
    }

    private TrainingAppointmentEntity mustGetInstructorPendingAppointment(Long appointmentId, Long instructorId) {
        TrainingAppointmentEntity appointment = trainingAppointmentMapper.findByIdForUpdate(appointmentId);
        if (appointment == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "预约不存在");
        }
        if (!instructorId.equals(appointment.getInstructorId())) {
            throw BusinessException.of(ErrorCode.FORBIDDEN, "无权操作该预约");
        }
        if (appointment.getStatus() != APPOINTMENT_PENDING) {
            throw BusinessException.of(ErrorCode.INVALID_STATE, "当前预约状态不支持该操作");
        }
        return appointment;
    }

    private AppointmentDto mustGetAppointmentDto(Long appointmentId) {
        AppointmentViewRow row = trainingAppointmentMapper.findViewById(appointmentId);
        if (row == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "预约不存在");
        }
        return DtoMapper.toAppointmentDto(row);
    }

    private void reserveScheduleSlot(InstructorScheduleEntity schedule) {
        int newReserved = schedule.getReservedCount() + 1;
        int nextStatus = newReserved >= schedule.getMaxStudentCount() ? SCHEDULE_FULL : SCHEDULE_AVAILABLE;

        InstructorScheduleEntity update = new InstructorScheduleEntity();
        update.setId(schedule.getId());
        update.setReservedCount(newReserved);
        update.setScheduleStatus(nextStatus);
        instructorScheduleMapper.update(update);
    }

    private void releaseScheduleSlot(Long scheduleId) {
        InstructorScheduleEntity schedule = instructorScheduleMapper.findByIdForUpdate(scheduleId);
        if (schedule == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "排班不存在");
        }
        int newReserved = Math.max(0, schedule.getReservedCount() - 1);
        int nextStatus;
        if (schedule.getScheduleStatus() == SCHEDULE_FROZEN) {
            nextStatus = SCHEDULE_FROZEN;
        } else if (schedule.getScheduleStatus() == SCHEDULE_CLOSED) {
            nextStatus = SCHEDULE_CLOSED;
        } else {
            nextStatus = newReserved >= schedule.getMaxStudentCount() ? SCHEDULE_FULL : SCHEDULE_AVAILABLE;
        }

        InstructorScheduleEntity update = new InstructorScheduleEntity();
        update.setId(schedule.getId());
        update.setReservedCount(newReserved);
        update.setScheduleStatus(nextStatus);
        instructorScheduleMapper.update(update);
    }

    private void writeOpLog(
            Long appointmentId,
            Long operatorUserId,
            String actionType,
            Integer beforeStatus,
            Integer afterStatus,
            String note) {
        AppointmentOpLogEntity log = new AppointmentOpLogEntity();
        log.setAppointmentId(appointmentId);
        log.setOperatorUserId(operatorUserId);
        log.setActionType(actionType);
        log.setBeforeStatus(beforeStatus);
        log.setAfterStatus(afterStatus);
        log.setNote(note);
        appointmentOpLogMapper.insert(log);
    }

    private String generateAppointmentNo() {
        String suffix = UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
        return "APT" + LocalDateTime.now().format(APPOINTMENT_NO_TIME) + suffix;
    }
}
