package com.drivingbooking.driving_booking_backend.modules.schedule.service;

import com.drivingbooking.driving_booking_backend.common.api.ErrorCode;
import com.drivingbooking.driving_booking_backend.common.api.PageResponse;
import com.drivingbooking.driving_booking_backend.common.exception.BusinessException;
import com.drivingbooking.driving_booking_backend.common.util.DtoMapper;
import com.drivingbooking.driving_booking_backend.common.util.PageQuery;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.InstructorProfileEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.InstructorScheduleEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.InstructorVehicleEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.ScheduleViewRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.StudentProfileEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.VehicleEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.InstructorProfileMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.InstructorScheduleMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.InstructorVehicleMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.StudentProfileMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.TrainingAppointmentMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.VehicleMapper;
import com.drivingbooking.driving_booking_backend.modules.schedule.dto.CreateScheduleBatchRequest;
import com.drivingbooking.driving_booking_backend.modules.schedule.dto.CreateScheduleBatchResponse;
import com.drivingbooking.driving_booking_backend.modules.schedule.dto.CreateScheduleItemRequest;
import com.drivingbooking.driving_booking_backend.modules.schedule.dto.ScheduleDto;
import com.drivingbooking.driving_booking_backend.modules.schedule.dto.ScheduleStatusResponse;
import com.drivingbooking.driving_booking_backend.modules.schedule.dto.UpdateScheduleRequest;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ScheduleService {
    private static final int INSTRUCTOR_ACTIVE = 1;
    private static final int VEHICLE_NORMAL = 1;
    private static final int ENROLLMENT_APPROVED = 1;

    private static final int SCHEDULE_AVAILABLE = 1;
    private static final int SCHEDULE_FULL = 2;
    private static final int SCHEDULE_CLOSED = 3;
    private static final int SCHEDULE_FROZEN = 4;

    private final InstructorProfileMapper instructorProfileMapper;
    private final InstructorScheduleMapper instructorScheduleMapper;
    private final InstructorVehicleMapper instructorVehicleMapper;
    private final StudentProfileMapper studentProfileMapper;
    private final TrainingAppointmentMapper trainingAppointmentMapper;
    private final VehicleMapper vehicleMapper;

    public ScheduleService(
            InstructorProfileMapper instructorProfileMapper,
            InstructorScheduleMapper instructorScheduleMapper,
            InstructorVehicleMapper instructorVehicleMapper,
            StudentProfileMapper studentProfileMapper,
            TrainingAppointmentMapper trainingAppointmentMapper,
            VehicleMapper vehicleMapper) {
        this.instructorProfileMapper = instructorProfileMapper;
        this.instructorScheduleMapper = instructorScheduleMapper;
        this.instructorVehicleMapper = instructorVehicleMapper;
        this.studentProfileMapper = studentProfileMapper;
        this.trainingAppointmentMapper = trainingAppointmentMapper;
        this.vehicleMapper = vehicleMapper;
    }

    @Transactional
    public CreateScheduleBatchResponse createBatch(Long instructorUserId, CreateScheduleBatchRequest request) {
        InstructorProfileEntity instructor = mustGetInstructorByUserId(instructorUserId);
        if (!isInstructorActive(instructor.getStatus())) {
            throw BusinessException.of(ErrorCode.INVALID_STATE, "教练状态不可创建排班");
        }

        List<ScheduleDto> schedules = new ArrayList<>();
        for (CreateScheduleItemRequest item : request.getItems()) {
            validateScheduleWindow(item.getScheduleDate(), item.getStartTime(), item.getEndTime());
            validateFutureStartTime(item.getStartTime());
            validateSubjectType(item.getSubjectType());
            verifyVehicleBinding(instructor.getId(), item.getVehicleId(), item.getSubjectType());
            checkTimeOverlap(instructor.getId(), null, item.getStartTime(), item.getEndTime());

            InstructorScheduleEntity entity = new InstructorScheduleEntity();
            entity.setInstructorId(instructor.getId());
            entity.setVehicleId(item.getVehicleId());
            entity.setSubjectType(item.getSubjectType());
            entity.setScheduleDate(item.getScheduleDate());
            entity.setStartTime(item.getStartTime());
            entity.setEndTime(item.getEndTime());
            entity.setMaxStudentCount(item.getMaxStudentCount());
            entity.setReservedCount(0);
            entity.setScheduleStatus(SCHEDULE_AVAILABLE);
            entity.setAutoConfirm(item.getAutoConfirm());
            instructorScheduleMapper.insert(entity);

            schedules.add(mustGetScheduleDto(entity.getId()));
        }

        return CreateScheduleBatchResponse.builder()
                .createdCount(schedules.size())
                .schedules(schedules)
                .build();
    }

    public PageResponse<ScheduleDto> queryMySchedules(
            Long instructorUserId,
            LocalDate dateFrom,
            LocalDate dateTo,
            Integer scheduleStatus,
            Integer pageNo,
            Integer pageSize) {
        InstructorProfileEntity instructor = mustGetInstructorByUserId(instructorUserId);
        int safePageNo = PageQuery.safePageNo(pageNo);
        int safePageSize = PageQuery.safePageSize(pageSize);
        int offset = PageQuery.offset(safePageNo, safePageSize);

        List<ScheduleDto> list = instructorScheduleMapper
                .queryByInstructor(instructor.getId(), dateFrom, dateTo, scheduleStatus, offset, safePageSize)
                .stream()
                .map(DtoMapper::toScheduleDto)
                .collect(Collectors.toList());
        long total = instructorScheduleMapper.countByInstructor(instructor.getId(), dateFrom, dateTo, scheduleStatus);
        return PageResponse.of(list, safePageNo, safePageSize, total);
    }

    @Transactional
    public ScheduleDto updateSchedule(Long instructorUserId, Long scheduleId, UpdateScheduleRequest request) {
        InstructorProfileEntity instructor = mustGetInstructorByUserId(instructorUserId);
        InstructorScheduleEntity current = mustGetMySchedule(instructor.getId(), scheduleId);
        if (SCHEDULE_FROZEN == current.getScheduleStatus()) {
            throw BusinessException.of(ErrorCode.INVALID_STATE, "冻结排班不可编辑");
        }

        Long targetVehicleId = request.getVehicleId() != null ? request.getVehicleId() : current.getVehicleId();
        LocalDateTime targetStartTime = request.getStartTime() != null ? request.getStartTime() : current.getStartTime();
        LocalDateTime targetEndTime = request.getEndTime() != null ? request.getEndTime() : current.getEndTime();
        Integer targetMaxStudentCount = request.getMaxStudentCount() != null
                ? request.getMaxStudentCount()
                : current.getMaxStudentCount();

        validateScheduleWindow(current.getScheduleDate(), targetStartTime, targetEndTime);
        validateFutureStartTime(targetStartTime);
        verifyVehicleBinding(instructor.getId(), targetVehicleId, current.getSubjectType());
        checkTimeOverlap(instructor.getId(), scheduleId, targetStartTime, targetEndTime);

        if (targetMaxStudentCount < current.getReservedCount()) {
            throw BusinessException.of(ErrorCode.CONFLICT, "最大人数不能小于已预约人数");
        }

        InstructorScheduleEntity update = new InstructorScheduleEntity();
        update.setId(scheduleId);
        update.setVehicleId(request.getVehicleId());
        update.setStartTime(request.getStartTime());
        update.setEndTime(request.getEndTime());
        update.setMaxStudentCount(request.getMaxStudentCount());
        update.setAutoConfirm(request.getAutoConfirm());

        if (current.getScheduleStatus() == SCHEDULE_AVAILABLE || current.getScheduleStatus() == SCHEDULE_FULL) {
            int nextStatus = targetMaxStudentCount <= current.getReservedCount() ? SCHEDULE_FULL : SCHEDULE_AVAILABLE;
            update.setScheduleStatus(nextStatus);
        }

        instructorScheduleMapper.update(update);
        return mustGetScheduleDto(scheduleId);
    }

    @Transactional
    public ScheduleStatusResponse updateScheduleStatus(Long instructorUserId, Long scheduleId, Integer scheduleStatus) {
        if (scheduleStatus != SCHEDULE_AVAILABLE && scheduleStatus != SCHEDULE_CLOSED) {
            throw BusinessException.of(ErrorCode.VALIDATION_ERROR, "仅支持切换为可预约或已关闭");
        }

        InstructorProfileEntity instructor = mustGetInstructorByUserId(instructorUserId);
        InstructorScheduleEntity current = mustGetMySchedule(instructor.getId(), scheduleId);
        if (current.getScheduleStatus() == SCHEDULE_FROZEN) {
            throw BusinessException.of(ErrorCode.INVALID_STATE, "冻结排班不可手动改状态");
        }

        int nextStatus = scheduleStatus;
        if (scheduleStatus == SCHEDULE_AVAILABLE && current.getReservedCount() >= current.getMaxStudentCount()) {
            nextStatus = SCHEDULE_FULL;
        }
        instructorScheduleMapper.updateStatus(scheduleId, nextStatus);
        return ScheduleStatusResponse.builder()
                .id(scheduleId)
                .scheduleStatus(nextStatus)
                .updatedAt(LocalDateTime.now())
                .build();
    }

    @Transactional
    public void deleteSchedule(Long instructorUserId, Long scheduleId) {
        InstructorProfileEntity instructor = mustGetInstructorByUserId(instructorUserId);
        InstructorScheduleEntity current = mustGetMySchedule(instructor.getId(), scheduleId);
        if (!current.getStartTime().isAfter(LocalDateTime.now())) {
            throw BusinessException.of(ErrorCode.INVALID_STATE, "已开始或过期排班不能删除");
        }
        if (trainingAppointmentMapper.countBySchedule(scheduleId) > 0) {
            throw BusinessException.of(ErrorCode.INVALID_STATE, "已有预约记录的排班不能删除，可关闭排班");
        }
        instructorScheduleMapper.deleteById(scheduleId);
    }

    public PageResponse<ScheduleDto> queryAvailableSchedules(
            Long studentUserId,
            Integer subjectType,
            Long instructorId,
            LocalDate dateFrom,
            LocalDate dateTo,
            Integer pageNo,
            Integer pageSize) {
        StudentProfileEntity student = mustGetStudentByUserId(studentUserId);
        if (student.getEnrollmentStatus() == null || student.getEnrollmentStatus() != ENROLLMENT_APPROVED) {
            throw BusinessException.of(ErrorCode.INVALID_STATE, "学员审核通过后才可预约");
        }
        validateSubjectType(subjectType);
        if (dateFrom == null || dateTo == null || dateFrom.isAfter(dateTo)) {
            throw BusinessException.of(ErrorCode.VALIDATION_ERROR, "日期区间不合法");
        }

        int safePageNo = PageQuery.safePageNo(pageNo);
        int safePageSize = PageQuery.safePageSize(pageSize);
        int offset = PageQuery.offset(safePageNo, safePageSize);

        List<ScheduleDto> list = instructorScheduleMapper
                .queryAvailable(subjectType, instructorId, dateFrom, dateTo, offset, safePageSize)
                .stream()
                .map(DtoMapper::toScheduleDto)
                .collect(Collectors.toList());
        long total = instructorScheduleMapper.countAvailable(subjectType, instructorId, dateFrom, dateTo);
        return PageResponse.of(list, safePageNo, safePageSize, total);
    }

    private InstructorProfileEntity mustGetInstructorByUserId(Long userId) {
        InstructorProfileEntity instructor = instructorProfileMapper.findByUserId(userId);
        if (instructor == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "教练档案不存在");
        }
        return instructor;
    }

    private StudentProfileEntity mustGetStudentByUserId(Long userId) {
        StudentProfileEntity student = studentProfileMapper.findByUserId(userId);
        if (student == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "学员档案不存在");
        }
        return student;
    }

    private InstructorScheduleEntity mustGetMySchedule(Long instructorId, Long scheduleId) {
        InstructorScheduleEntity current = instructorScheduleMapper.findById(scheduleId);
        if (current == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "排班不存在");
        }
        if (!instructorId.equals(current.getInstructorId())) {
            throw BusinessException.of(ErrorCode.FORBIDDEN, "无权操作该排班");
        }
        return current;
    }

    private ScheduleDto mustGetScheduleDto(Long scheduleId) {
        ScheduleViewRow row = instructorScheduleMapper.findViewById(scheduleId);
        if (row == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "排班不存在");
        }
        return DtoMapper.toScheduleDto(row);
    }

    private void validateScheduleWindow(LocalDate scheduleDate, LocalDateTime startTime, LocalDateTime endTime) {
        if (scheduleDate == null || startTime == null || endTime == null || !endTime.isAfter(startTime)) {
            throw BusinessException.of(ErrorCode.VALIDATION_ERROR, "排班时间不合法");
        }
        if (!scheduleDate.equals(startTime.toLocalDate()) || !scheduleDate.equals(endTime.toLocalDate())) {
            throw BusinessException.of(ErrorCode.VALIDATION_ERROR, "排班日期必须与开始结束时间一致");
        }
    }

    private void validateFutureStartTime(LocalDateTime startTime) {
        if (!startTime.isAfter(LocalDateTime.now())) {
            throw BusinessException.of(ErrorCode.INVALID_STATE, "只能发布未来时间的排班");
        }
    }

    private void verifyVehicleBinding(Long instructorId, Long vehicleId, Integer subjectType) {
        InstructorVehicleEntity binding = instructorVehicleMapper.findActiveBinding(instructorId, vehicleId);
        if (binding == null) {
            throw BusinessException.of(ErrorCode.CONFLICT, "车辆未绑定到该教练");
        }
        VehicleEntity vehicle = vehicleMapper.findById(vehicleId);
        if (vehicle == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "车辆不存在");
        }
        if (vehicle.getStatus() == null || vehicle.getStatus() != VEHICLE_NORMAL) {
            throw BusinessException.of(ErrorCode.INVALID_STATE, "车辆状态不可用于排班");
        }
        if (!subjectType.equals(vehicle.getSubjectType())) {
            throw BusinessException.of(ErrorCode.CONFLICT, "排班科目与车辆科目不一致");
        }
    }

    private void checkTimeOverlap(Long instructorId, Long excludeScheduleId, LocalDateTime startTime, LocalDateTime endTime) {
        long overlapCount = instructorScheduleMapper.countTimeOverlap(instructorId, excludeScheduleId, startTime, endTime);
        if (overlapCount > 0) {
            throw BusinessException.of(ErrorCode.CONFLICT, "排班时段冲突");
        }
    }

    private void validateSubjectType(Integer subjectType) {
        if (subjectType == null || (subjectType != 2 && subjectType != 3)) {
            throw BusinessException.of(ErrorCode.VALIDATION_ERROR, "仅支持科目二/科目三");
        }
    }

    private boolean isInstructorActive(Integer status) {
        return status != null && status == INSTRUCTOR_ACTIVE;
    }
}
