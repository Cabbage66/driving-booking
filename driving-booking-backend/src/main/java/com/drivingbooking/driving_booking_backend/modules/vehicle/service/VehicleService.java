package com.drivingbooking.driving_booking_backend.modules.vehicle.service;

import com.drivingbooking.driving_booking_backend.common.api.ErrorCode;
import com.drivingbooking.driving_booking_backend.common.api.PageResponse;
import com.drivingbooking.driving_booking_backend.common.exception.BusinessException;
import com.drivingbooking.driving_booking_backend.common.util.PageQuery;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.InstructorProfileEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.InstructorVehicleBindingViewRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.InstructorVehicleEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.VehicleEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.VehicleMaintenanceEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.VehicleMaintenanceViewRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.InstructorProfileMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.InstructorScheduleMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.InstructorVehicleAdminMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.VehicleMaintenanceMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.VehicleMapper;
import com.drivingbooking.driving_booking_backend.modules.vehicle.dto.CompleteVehicleMaintenanceRequest;
import com.drivingbooking.driving_booking_backend.modules.vehicle.dto.CreateInstructorVehicleBindingRequest;
import com.drivingbooking.driving_booking_backend.modules.vehicle.dto.CreateVehicleMaintenanceRequest;
import com.drivingbooking.driving_booking_backend.modules.vehicle.dto.CreateVehicleRequest;
import com.drivingbooking.driving_booking_backend.modules.vehicle.dto.InstructorVehicleBindingDto;
import com.drivingbooking.driving_booking_backend.modules.vehicle.dto.InstructorVehicleBindingStatusResponse;
import com.drivingbooking.driving_booking_backend.modules.vehicle.dto.MaintenanceStatusResponse;
import com.drivingbooking.driving_booking_backend.modules.vehicle.dto.StartVehicleMaintenanceRequest;
import com.drivingbooking.driving_booking_backend.modules.vehicle.dto.UpdateInstructorVehicleBindingStatusRequest;
import com.drivingbooking.driving_booking_backend.modules.vehicle.dto.UpdateVehicleRequest;
import com.drivingbooking.driving_booking_backend.modules.vehicle.dto.VehicleInfoDto;
import com.drivingbooking.driving_booking_backend.modules.vehicle.dto.VehicleMaintenanceDto;
import com.drivingbooking.driving_booking_backend.modules.vehicle.dto.VehicleStatusResponse;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class VehicleService {
    private static final int VEHICLE_NORMAL = 1;
    private static final int VEHICLE_MAINTAINING = 2;
    private static final int VEHICLE_SCRAPPED = 3;

    private static final int MAINTENANCE_PENDING = 1;
    private static final int MAINTENANCE_IN_PROGRESS = 2;
    private static final int MAINTENANCE_DONE = 3;

    private final VehicleMapper vehicleMapper;
    private final InstructorVehicleAdminMapper instructorVehicleAdminMapper;
    private final InstructorProfileMapper instructorProfileMapper;
    private final VehicleMaintenanceMapper vehicleMaintenanceMapper;
    private final InstructorScheduleMapper instructorScheduleMapper;

    public VehicleService(
            VehicleMapper vehicleMapper,
            InstructorVehicleAdminMapper instructorVehicleAdminMapper,
            InstructorProfileMapper instructorProfileMapper,
            VehicleMaintenanceMapper vehicleMaintenanceMapper,
            InstructorScheduleMapper instructorScheduleMapper) {
        this.vehicleMapper = vehicleMapper;
        this.instructorVehicleAdminMapper = instructorVehicleAdminMapper;
        this.instructorProfileMapper = instructorProfileMapper;
        this.vehicleMaintenanceMapper = vehicleMaintenanceMapper;
        this.instructorScheduleMapper = instructorScheduleMapper;
    }

    public PageResponse<VehicleInfoDto> queryVehicles(
            Integer subjectType,
            Integer status,
            String keyword,
            Integer pageNo,
            Integer pageSize) {
        int safePageNo = PageQuery.safePageNo(pageNo);
        int safePageSize = PageQuery.safePageSize(pageSize);
        int offset = PageQuery.offset(safePageNo, safePageSize);
        List<VehicleInfoDto> list = vehicleMapper
                .queryPage(subjectType, status, keyword, offset, safePageSize)
                .stream()
                .map(this::toVehicleDto)
                .collect(Collectors.toList());
        long total = vehicleMapper.countPage(subjectType, status, keyword);
        return PageResponse.of(list, safePageNo, safePageSize, total);
    }

    @Transactional
    public VehicleInfoDto createVehicle(CreateVehicleRequest request) {
        if (vehicleMapper.countByPlateNo(request.getPlateNo()) > 0) {
            throw BusinessException.of(ErrorCode.CONFLICT, "车牌号已存在");
        }
        VehicleEntity entity = new VehicleEntity();
        entity.setPlateNo(request.getPlateNo());
        entity.setVehicleModel(request.getVehicleModel());
        entity.setBrand(request.getBrand());
        entity.setSubjectType(request.getSubjectType());
        entity.setSeatCount(request.getSeatCount() == null ? 5 : request.getSeatCount());
        entity.setPurchaseDate(request.getPurchaseDate());
        entity.setStatus(request.getStatus() == null ? VEHICLE_NORMAL : request.getStatus());
        entity.setCurrentMileage(request.getCurrentMileage() == null ? java.math.BigDecimal.ZERO : request.getCurrentMileage());
        entity.setRemark(request.getRemark());
        vehicleMapper.insert(entity);
        return toVehicleDto(vehicleMapper.findById(entity.getId()));
    }

    @Transactional
    public VehicleInfoDto updateVehicle(Long id, UpdateVehicleRequest request) {
        VehicleEntity current = mustGetVehicle(id);
        if (request.getPlateNo() != null && !request.getPlateNo().isBlank()
                && vehicleMapper.countByPlateNoExcludeId(request.getPlateNo(), id) > 0) {
            throw BusinessException.of(ErrorCode.CONFLICT, "车牌号已存在");
        }
        VehicleEntity update = new VehicleEntity();
        update.setId(id);
        update.setPlateNo(request.getPlateNo());
        update.setVehicleModel(request.getVehicleModel());
        update.setBrand(request.getBrand());
        update.setSubjectType(request.getSubjectType());
        update.setSeatCount(request.getSeatCount());
        update.setPurchaseDate(request.getPurchaseDate());
        update.setCurrentMileage(request.getCurrentMileage());
        update.setRemark(request.getRemark());
        vehicleMapper.update(update);
        return toVehicleDto(vehicleMapper.findById(id));
    }

    @Transactional
    public VehicleStatusResponse updateVehicleStatus(Long id, Integer status) {
        VehicleEntity current = mustGetVehicle(id);
        vehicleMapper.updateStatus(id, status);
        if (status == VEHICLE_MAINTAINING) {
            instructorScheduleMapper.freezeByVehicle(id);
        } else if (current.getStatus() != null && current.getStatus() == VEHICLE_MAINTAINING && status == VEHICLE_NORMAL) {
            instructorScheduleMapper.unfreezeByVehicle(id);
        }
        return VehicleStatusResponse.builder()
                .id(id)
                .status(status)
                .updatedAt(LocalDateTime.now())
                .build();
    }

    public PageResponse<InstructorVehicleBindingDto> queryBindings(
            Long instructorId,
            Long vehicleId,
            Integer status,
            Integer pageNo,
            Integer pageSize) {
        int safePageNo = PageQuery.safePageNo(pageNo);
        int safePageSize = PageQuery.safePageSize(pageSize);
        int offset = PageQuery.offset(safePageNo, safePageSize);
        List<InstructorVehicleBindingDto> list = instructorVehicleAdminMapper
                .queryPage(instructorId, vehicleId, status, offset, safePageSize)
                .stream()
                .map(this::toBindingDto)
                .collect(Collectors.toList());
        long total = instructorVehicleAdminMapper.countPage(instructorId, vehicleId, status);
        return PageResponse.of(list, safePageNo, safePageSize, total);
    }

    @Transactional
    public InstructorVehicleBindingDto createBinding(CreateInstructorVehicleBindingRequest request) {
        InstructorProfileEntity instructor = instructorProfileMapper.findById(request.getInstructorId());
        if (instructor == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "教练不存在");
        }
        VehicleEntity vehicle = mustGetVehicle(request.getVehicleId());
        if (vehicle.getStatus() != null && vehicle.getStatus() == VEHICLE_SCRAPPED) {
            throw BusinessException.of(ErrorCode.INVALID_STATE, "报废车辆不可绑定");
        }

        InstructorVehicleEntity entity = new InstructorVehicleEntity();
        entity.setInstructorId(request.getInstructorId());
        entity.setVehicleId(request.getVehicleId());
        entity.setBindStartDate(request.getBindStartDate());
        entity.setBindEndDate(request.getBindEndDate());
        entity.setIsPrimary(request.getIsPrimary() == null ? 0 : request.getIsPrimary());
        entity.setStatus(request.getStatus() == null ? 1 : request.getStatus());
        instructorVehicleAdminMapper.insert(entity);

        if (entity.getIsPrimary() != null && entity.getIsPrimary() == 1 && entity.getStatus() != null && entity.getStatus() == 1) {
            instructorVehicleAdminMapper.clearPrimaryByInstructor(entity.getInstructorId(), entity.getId());
        }
        return getBindingById(entity.getId());
    }

    @Transactional
    public InstructorVehicleBindingStatusResponse updateBindingStatus(
            Long id,
            UpdateInstructorVehicleBindingStatusRequest request) {
        InstructorVehicleEntity current = instructorVehicleAdminMapper.findById(id);
        if (current == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "绑定关系不存在");
        }
        LocalDateTime bindEndDate = request.getBindEndDate();
        if (request.getStatus() != null && request.getStatus() == 0 && bindEndDate == null) {
            bindEndDate = LocalDateTime.now();
        }
        instructorVehicleAdminMapper.updateStatus(id, request.getStatus(), bindEndDate);
        return InstructorVehicleBindingStatusResponse.builder()
                .id(id)
                .status(request.getStatus())
                .bindEndDate(bindEndDate)
                .build();
    }

    public PageResponse<VehicleMaintenanceDto> queryMaintenances(
            Long vehicleId,
            Integer maintenanceStatus,
            LocalDateTime dateFrom,
            LocalDateTime dateTo,
            Integer pageNo,
            Integer pageSize) {
        int safePageNo = PageQuery.safePageNo(pageNo);
        int safePageSize = PageQuery.safePageSize(pageSize);
        int offset = PageQuery.offset(safePageNo, safePageSize);
        List<VehicleMaintenanceDto> list = vehicleMaintenanceMapper
                .queryPage(vehicleId, maintenanceStatus, dateFrom, dateTo, offset, safePageSize)
                .stream()
                .map(this::toMaintenanceDto)
                .collect(Collectors.toList());
        long total = vehicleMaintenanceMapper.countPage(vehicleId, maintenanceStatus, dateFrom, dateTo);
        return PageResponse.of(list, safePageNo, safePageSize, total);
    }

    @Transactional
    public VehicleMaintenanceDto createMaintenance(Long operatorUserId, CreateVehicleMaintenanceRequest request) {
        mustGetVehicle(request.getVehicleId());
        VehicleMaintenanceEntity entity = new VehicleMaintenanceEntity();
        entity.setVehicleId(request.getVehicleId());
        entity.setFaultDesc(request.getFaultDesc());
        entity.setMaintenanceStatus(MAINTENANCE_PENDING);
        entity.setStartTime(request.getStartTime());
        entity.setCostAmount(request.getCostAmount());
        entity.setOperatorId(operatorUserId);
        entity.setRemark(request.getRemark());
        vehicleMaintenanceMapper.insert(entity);
        return getMaintenanceById(entity.getId());
    }

    @Transactional
    public MaintenanceStatusResponse startMaintenance(Long maintenanceId, StartVehicleMaintenanceRequest request) {
        VehicleMaintenanceEntity current = vehicleMaintenanceMapper.findById(maintenanceId);
        if (current == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "维修工单不存在");
        }
        if (current.getMaintenanceStatus() != MAINTENANCE_PENDING) {
            throw BusinessException.of(ErrorCode.INVALID_STATE, "当前工单状态不可开工");
        }

        current.setMaintenanceStatus(MAINTENANCE_IN_PROGRESS);
        current.setStartTime(request.getStartTime());
        current.setRemark(request.getRemark());
        vehicleMaintenanceMapper.updateStatusAndDetail(current);
        vehicleMapper.updateStatus(current.getVehicleId(), VEHICLE_MAINTAINING);
        instructorScheduleMapper.freezeByVehicle(current.getVehicleId());

        return MaintenanceStatusResponse.builder()
                .id(maintenanceId)
                .maintenanceStatus(MAINTENANCE_IN_PROGRESS)
                .startTime(request.getStartTime())
                .build();
    }

    @Transactional
    public MaintenanceStatusResponse completeMaintenance(Long maintenanceId, CompleteVehicleMaintenanceRequest request) {
        VehicleMaintenanceEntity current = vehicleMaintenanceMapper.findById(maintenanceId);
        if (current == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "维修工单不存在");
        }
        if (current.getMaintenanceStatus() != MAINTENANCE_IN_PROGRESS) {
            throw BusinessException.of(ErrorCode.INVALID_STATE, "当前工单状态不可完工");
        }

        current.setMaintenanceStatus(MAINTENANCE_DONE);
        current.setEndTime(request.getEndTime());
        current.setCostAmount(request.getCostAmount());
        current.setRemark(request.getRemark());
        vehicleMaintenanceMapper.updateStatusAndDetail(current);
        vehicleMapper.updateStatus(current.getVehicleId(), VEHICLE_NORMAL);
        instructorScheduleMapper.unfreezeByVehicle(current.getVehicleId());

        return MaintenanceStatusResponse.builder()
                .id(maintenanceId)
                .maintenanceStatus(MAINTENANCE_DONE)
                .endTime(request.getEndTime())
                .costAmount(request.getCostAmount())
                .build();
    }

    private VehicleEntity mustGetVehicle(Long id) {
        VehicleEntity vehicle = vehicleMapper.findById(id);
        if (vehicle == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "车辆不存在");
        }
        return vehicle;
    }

    private VehicleInfoDto toVehicleDto(VehicleEntity entity) {
        VehicleInfoDto dto = new VehicleInfoDto();
        dto.setId(entity.getId());
        dto.setPlateNo(entity.getPlateNo());
        dto.setVehicleModel(entity.getVehicleModel());
        dto.setBrand(entity.getBrand());
        dto.setSubjectType(entity.getSubjectType());
        dto.setSeatCount(entity.getSeatCount());
        dto.setPurchaseDate(entity.getPurchaseDate());
        dto.setStatus(entity.getStatus());
        dto.setCurrentMileage(entity.getCurrentMileage());
        dto.setRemark(entity.getRemark());
        return dto;
    }

    private InstructorVehicleBindingDto toBindingDto(InstructorVehicleBindingViewRow row) {
        InstructorVehicleBindingDto dto = new InstructorVehicleBindingDto();
        dto.setId(row.getId());
        dto.setInstructorId(row.getInstructorId());
        dto.setVehicleId(row.getVehicleId());
        dto.setBindStartDate(row.getBindStartDate());
        dto.setBindEndDate(row.getBindEndDate());
        dto.setIsPrimary(row.getIsPrimary());
        dto.setStatus(row.getStatus());
        dto.setInstructorName(row.getInstructorName());
        dto.setPlateNo(row.getPlateNo());
        return dto;
    }

    private VehicleMaintenanceDto toMaintenanceDto(VehicleMaintenanceViewRow row) {
        VehicleMaintenanceDto dto = new VehicleMaintenanceDto();
        dto.setId(row.getId());
        dto.setVehicleId(row.getVehicleId());
        dto.setPlateNo(row.getPlateNo());
        dto.setFaultDesc(row.getFaultDesc());
        dto.setMaintenanceStatus(row.getMaintenanceStatus());
        dto.setStartTime(row.getStartTime());
        dto.setEndTime(row.getEndTime());
        dto.setCostAmount(row.getCostAmount());
        dto.setOperatorId(row.getOperatorId());
        dto.setOperatorName(row.getOperatorName());
        dto.setRemark(row.getRemark());
        return dto;
    }

    private InstructorVehicleBindingDto getBindingById(Long id) {
        List<InstructorVehicleBindingDto> list = instructorVehicleAdminMapper
                .queryPage(null, null, null, 0, 1000)
                .stream()
                .filter(row -> id.equals(row.getId()))
                .map(this::toBindingDto)
                .collect(Collectors.toList());
        if (list.isEmpty()) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "绑定关系不存在");
        }
        return list.get(0);
    }

    private VehicleMaintenanceDto getMaintenanceById(Long id) {
        List<VehicleMaintenanceDto> list = vehicleMaintenanceMapper
                .queryPage(null, null, null, null, 0, 1000)
                .stream()
                .filter(row -> id.equals(row.getId()))
                .map(this::toMaintenanceDto)
                .collect(Collectors.toList());
        if (list.isEmpty()) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "维修工单不存在");
        }
        return list.get(0);
    }
}
