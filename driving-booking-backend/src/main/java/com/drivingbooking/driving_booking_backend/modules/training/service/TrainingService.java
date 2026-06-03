package com.drivingbooking.driving_booking_backend.modules.training.service;

import com.drivingbooking.driving_booking_backend.common.api.ErrorCode;
import com.drivingbooking.driving_booking_backend.common.api.PageResponse;
import com.drivingbooking.driving_booking_backend.common.exception.BusinessException;
import com.drivingbooking.driving_booking_backend.common.util.DtoMapper;
import com.drivingbooking.driving_booking_backend.common.util.PageQuery;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.AppointmentOpLogEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.InstructorProfileEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.StudentProfileEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.StudentTrainingProgressEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.TrainingAppointmentEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.TrainingSessionRecordEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.AppointmentOpLogMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.InstructorProfileMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.StudentProfileMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.StudentTrainingProgressMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.TrainingAppointmentMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.TrainingSessionRecordMapper;
import com.drivingbooking.driving_booking_backend.modules.student.dto.TrainingProgressDto;
import com.drivingbooking.driving_booking_backend.modules.training.dto.CreateTrainingSessionRequest;
import com.drivingbooking.driving_booking_backend.modules.training.dto.CreateTrainingSessionResponse;
import com.drivingbooking.driving_booking_backend.modules.training.dto.TrainingSessionDto;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TrainingService {
    private static final int APPOINTMENT_CONFIRMED = 2;
    private static final int APPOINTMENT_COMPLETED = 3;

    private final InstructorProfileMapper instructorProfileMapper;
    private final StudentProfileMapper studentProfileMapper;
    private final TrainingAppointmentMapper trainingAppointmentMapper;
    private final TrainingSessionRecordMapper trainingSessionRecordMapper;
    private final StudentTrainingProgressMapper studentTrainingProgressMapper;
    private final AppointmentOpLogMapper appointmentOpLogMapper;

    public TrainingService(
            InstructorProfileMapper instructorProfileMapper,
            StudentProfileMapper studentProfileMapper,
            TrainingAppointmentMapper trainingAppointmentMapper,
            TrainingSessionRecordMapper trainingSessionRecordMapper,
            StudentTrainingProgressMapper studentTrainingProgressMapper,
            AppointmentOpLogMapper appointmentOpLogMapper) {
        this.instructorProfileMapper = instructorProfileMapper;
        this.studentProfileMapper = studentProfileMapper;
        this.trainingAppointmentMapper = trainingAppointmentMapper;
        this.trainingSessionRecordMapper = trainingSessionRecordMapper;
        this.studentTrainingProgressMapper = studentTrainingProgressMapper;
        this.appointmentOpLogMapper = appointmentOpLogMapper;
    }

    @Transactional
    public CreateTrainingSessionResponse submitTrainingSession(Long instructorUserId, CreateTrainingSessionRequest request) {
        InstructorProfileEntity instructor = mustGetInstructorByUserId(instructorUserId);
        validateSessionRequest(request);

        TrainingAppointmentEntity appointment = trainingAppointmentMapper.findByIdForUpdate(request.getAppointmentId());
        if (appointment == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "预约不存在");
        }
        if (!instructor.getId().equals(appointment.getInstructorId())) {
            throw BusinessException.of(ErrorCode.FORBIDDEN, "无权提交该预约训练记录");
        }
        if (appointment.getStatus() != APPOINTMENT_CONFIRMED) {
            throw BusinessException.of(ErrorCode.INVALID_STATE, "仅已预约状态可提交训练记录");
        }
        if (trainingSessionRecordMapper.findByAppointmentId(appointment.getId()) != null) {
            throw BusinessException.of(ErrorCode.CONFLICT, "该预约已提交训练记录");
        }

        TrainingSessionRecordEntity session = new TrainingSessionRecordEntity();
        session.setAppointmentId(appointment.getId());
        session.setStudentId(appointment.getStudentId());
        session.setInstructorId(appointment.getInstructorId());
        session.setVehicleId(appointment.getVehicleId());
        session.setSubjectType(appointment.getSubjectType());
        session.setStartTime(request.getStartTime());
        session.setEndTime(request.getEndTime());
        session.setDurationMinutes(request.getDurationMinutes());
        session.setPerformanceComment(request.getPerformanceComment());
        session.setDeductionItems(request.getDeductionItems());
        session.setMasteryLevel(request.getMasteryLevel());
        session.setAddedHours(request.getAddedHours());
        trainingSessionRecordMapper.insert(session);
        session.setCreatedAt(LocalDateTime.now());

        trainingAppointmentMapper.updateStatus(appointment.getId(), APPOINTMENT_COMPLETED);
        writeOpLog(
                appointment.getId(),
                instructorUserId,
                "COMPLETE",
                appointment.getStatus(),
                APPOINTMENT_COMPLETED,
                "提交训练记录并完成预约");

        TrainingProgressDto progress = updateStudentProgress(appointment, request.getAddedHours(), request.getEndTime());
        return CreateTrainingSessionResponse.builder()
                .session(DtoMapper.toTrainingSessionDto(session))
                .appointmentStatus(APPOINTMENT_COMPLETED)
                .progress(progress)
                .build();
    }

    public PageResponse<TrainingSessionDto> queryInstructorSessions(
            Long instructorUserId,
            Long studentId,
            Integer subjectType,
            LocalDateTime dateFrom,
            LocalDateTime dateTo,
            Integer pageNo,
            Integer pageSize) {
        InstructorProfileEntity instructor = mustGetInstructorByUserId(instructorUserId);
        int safePageNo = PageQuery.safePageNo(pageNo);
        int safePageSize = PageQuery.safePageSize(pageSize);
        int offset = PageQuery.offset(safePageNo, safePageSize);

        List<TrainingSessionDto> list = trainingSessionRecordMapper
                .queryByInstructor(instructor.getId(), studentId, subjectType, dateFrom, dateTo, offset, safePageSize)
                .stream()
                .map(DtoMapper::toTrainingSessionDto)
                .collect(Collectors.toList());
        long total = trainingSessionRecordMapper.countByInstructor(instructor.getId(), studentId, subjectType, dateFrom, dateTo);
        return PageResponse.of(list, safePageNo, safePageSize, total);
    }

    public TrainingProgressDto getStudentTrainingProgress(Long studentUserId) {
        StudentProfileEntity student = mustGetStudentByUserId(studentUserId);
        StudentTrainingProgressEntity progress = studentTrainingProgressMapper.findByStudentId(student.getId());
        TrainingProgressDto dto = DtoMapper.toProgressDto(progress);
        dto.setStudentId(student.getId());
        return dto;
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

    private void validateSessionRequest(CreateTrainingSessionRequest request) {
        if (!request.getEndTime().isAfter(request.getStartTime())) {
            throw BusinessException.of(ErrorCode.VALIDATION_ERROR, "训练时间不合法");
        }
        if (request.getAddedHours().compareTo(BigDecimal.ZERO) <= 0) {
            throw BusinessException.of(ErrorCode.VALIDATION_ERROR, "新增学时必须大于0");
        }
    }

    private TrainingProgressDto updateStudentProgress(
            TrainingAppointmentEntity appointment,
            BigDecimal addedHours,
            LocalDateTime lastTrainingTime) {
        StudentTrainingProgressEntity progress = studentTrainingProgressMapper.findByStudentId(appointment.getStudentId());
        if (progress == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "学员进度不存在");
        }

        BigDecimal subjectTwoHours = defaultZero(progress.getSubjectTwoHours());
        BigDecimal subjectThreeHours = defaultZero(progress.getSubjectThreeHours());
        BigDecimal totalHours = defaultZero(progress.getTotalTrainingHours()).add(addedHours);
        Integer subjectTwoStatus = progress.getSubjectTwoStatus() == null ? 0 : progress.getSubjectTwoStatus();
        Integer subjectThreeStatus = progress.getSubjectThreeStatus() == null ? 0 : progress.getSubjectThreeStatus();

        if (appointment.getSubjectType() != null && appointment.getSubjectType() == 2) {
            subjectTwoHours = subjectTwoHours.add(addedHours);
            if (subjectTwoStatus == 0) {
                subjectTwoStatus = 1;
            }
        } else if (appointment.getSubjectType() != null && appointment.getSubjectType() == 3) {
            subjectThreeHours = subjectThreeHours.add(addedHours);
            if (subjectThreeStatus == 0) {
                subjectThreeStatus = 1;
            }
        }

        studentTrainingProgressMapper.updateAfterTraining(
                appointment.getStudentId(),
                subjectTwoStatus,
                subjectThreeStatus,
                subjectTwoHours,
                subjectThreeHours,
                totalHours,
                lastTrainingTime);

        TrainingProgressDto dto = DtoMapper.toProgressDto(studentTrainingProgressMapper.findByStudentId(appointment.getStudentId()));
        dto.setStudentId(appointment.getStudentId());
        return dto;
    }

    private BigDecimal defaultZero(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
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
}
