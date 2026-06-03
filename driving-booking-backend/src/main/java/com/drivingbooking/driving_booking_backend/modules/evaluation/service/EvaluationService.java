package com.drivingbooking.driving_booking_backend.modules.evaluation.service;

import com.drivingbooking.driving_booking_backend.common.api.ErrorCode;
import com.drivingbooking.driving_booking_backend.common.api.PageResponse;
import com.drivingbooking.driving_booking_backend.common.exception.BusinessException;
import com.drivingbooking.driving_booking_backend.common.util.DtoMapper;
import com.drivingbooking.driving_booking_backend.common.util.PageQuery;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.AppointmentViewRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.InstructorProfileEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.InstructorRatingAggRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.StudentProfileEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.TrainingAppointmentEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.TrainingEvaluationEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.TrainingEvaluationViewRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.InstructorProfileMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.StudentProfileMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.TrainingAppointmentMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.TrainingEvaluationMapper;
import com.drivingbooking.driving_booking_backend.modules.appointment.dto.AppointmentDto;
import com.drivingbooking.driving_booking_backend.modules.evaluation.dto.SubmitEvaluationRequest;
import com.drivingbooking.driving_booking_backend.modules.evaluation.dto.TrainingEvaluationDto;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class EvaluationService {
    private static final int APPOINTMENT_COMPLETED = 3;

    private final StudentProfileMapper studentProfileMapper;
    private final InstructorProfileMapper instructorProfileMapper;
    private final TrainingAppointmentMapper trainingAppointmentMapper;
    private final TrainingEvaluationMapper trainingEvaluationMapper;

    public EvaluationService(
            StudentProfileMapper studentProfileMapper,
            InstructorProfileMapper instructorProfileMapper,
            TrainingAppointmentMapper trainingAppointmentMapper,
            TrainingEvaluationMapper trainingEvaluationMapper) {
        this.studentProfileMapper = studentProfileMapper;
        this.instructorProfileMapper = instructorProfileMapper;
        this.trainingAppointmentMapper = trainingAppointmentMapper;
        this.trainingEvaluationMapper = trainingEvaluationMapper;
    }

    public PageResponse<AppointmentDto> queryPendingEvaluations(Long studentUserId, Integer pageNo, Integer pageSize) {
        StudentProfileEntity student = mustGetStudentByUserId(studentUserId);
        int safePageNo = PageQuery.safePageNo(pageNo);
        int safePageSize = PageQuery.safePageSize(pageSize);
        int offset = PageQuery.offset(safePageNo, safePageSize);

        List<AppointmentDto> list = trainingAppointmentMapper
                .queryPendingEvaluationsByStudent(student.getId(), offset, safePageSize)
                .stream()
                .map(DtoMapper::toAppointmentDto)
                .collect(Collectors.toList());
        long total = trainingAppointmentMapper.countPendingEvaluationsByStudent(student.getId());
        return PageResponse.of(list, safePageNo, safePageSize, total);
    }

    @Transactional
    public TrainingEvaluationDto submitEvaluation(Long studentUserId, SubmitEvaluationRequest request) {
        StudentProfileEntity student = mustGetStudentByUserId(studentUserId);
        TrainingAppointmentEntity appointment = trainingAppointmentMapper.findByIdForUpdate(request.getAppointmentId());
        if (appointment == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "预约不存在");
        }
        if (!student.getId().equals(appointment.getStudentId())) {
            throw BusinessException.of(ErrorCode.FORBIDDEN, "无权评价该预约");
        }
        if (appointment.getStatus() != APPOINTMENT_COMPLETED) {
            throw BusinessException.of(ErrorCode.INVALID_STATE, "仅已完成预约可提交评价");
        }
        if (trainingEvaluationMapper.findByAppointmentId(appointment.getId()) != null) {
            throw BusinessException.of(ErrorCode.CONFLICT, "该预约已提交评价");
        }

        TrainingEvaluationEntity entity = new TrainingEvaluationEntity();
        entity.setAppointmentId(appointment.getId());
        entity.setStudentId(appointment.getStudentId());
        entity.setInstructorId(appointment.getInstructorId());
        entity.setVehicleId(appointment.getVehicleId());
        entity.setTeachingRating(request.getTeachingRating());
        entity.setVehicleRating(request.getVehicleRating());
        entity.setServiceRating(request.getServiceRating());
        entity.setContent(request.getContent());
        entity.setIsAnonymous(request.getIsAnonymous() == null ? 0 : request.getIsAnonymous());
        trainingEvaluationMapper.insert(entity);
        entity.setCreatedAt(LocalDateTime.now());

        recalculateInstructorRating(appointment.getInstructorId());
        return DtoMapper.toTrainingEvaluationDto(entity);
    }

    public PageResponse<TrainingEvaluationDto> queryInstructorEvaluations(
            Long instructorUserId,
            LocalDateTime dateFrom,
            LocalDateTime dateTo,
            Integer pageNo,
            Integer pageSize) {
        InstructorProfileEntity instructor = mustGetInstructorByUserId(instructorUserId);
        int safePageNo = PageQuery.safePageNo(pageNo);
        int safePageSize = PageQuery.safePageSize(pageSize);
        int offset = PageQuery.offset(safePageNo, safePageSize);

        List<TrainingEvaluationDto> list = trainingEvaluationMapper
                .queryByInstructor(instructor.getId(), dateFrom, dateTo, offset, safePageSize)
                .stream()
                .map(this::toEvaluationDtoForInstructor)
                .collect(Collectors.toList());
        long total = trainingEvaluationMapper.countByInstructor(instructor.getId(), dateFrom, dateTo);
        return PageResponse.of(list, safePageNo, safePageSize, total);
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

    private void recalculateInstructorRating(Long instructorId) {
        InstructorRatingAggRow agg = trainingEvaluationMapper.calcInstructorRating(instructorId);
        BigDecimal averageRating = agg == null || agg.getAverageRating() == null ? BigDecimal.ZERO : agg.getAverageRating();
        Integer totalRatingCount = agg == null || agg.getTotalRatingCount() == null ? 0 : agg.getTotalRatingCount();
        instructorProfileMapper.updateRating(instructorId, averageRating, totalRatingCount);
    }

    private TrainingEvaluationDto toEvaluationDtoForInstructor(TrainingEvaluationViewRow row) {
        TrainingEvaluationDto dto = DtoMapper.toTrainingEvaluationDto(row);
        if (row.getIsAnonymous() != null && row.getIsAnonymous() == 1) {
            dto.setStudentName("匿名学员");
        }
        return dto;
    }
}
