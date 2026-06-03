package com.drivingbooking.driving_booking_backend.modules.vehicle.controller;

import com.drivingbooking.driving_booking_backend.common.api.ApiResponse;
import com.drivingbooking.driving_booking_backend.common.api.PageResponse;
import com.drivingbooking.driving_booking_backend.common.util.RequestContext;
import com.drivingbooking.driving_booking_backend.common.util.SecurityUtil;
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
import com.drivingbooking.driving_booking_backend.modules.vehicle.dto.UpdateVehicleStatusRequest;
import com.drivingbooking.driving_booking_backend.modules.vehicle.dto.VehicleInfoDto;
import com.drivingbooking.driving_booking_backend.modules.vehicle.dto.VehicleMaintenanceDto;
import com.drivingbooking.driving_booking_backend.modules.vehicle.dto.VehicleStatusResponse;
import com.drivingbooking.driving_booking_backend.modules.vehicle.service.VehicleService;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.time.LocalDateTime;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class VehicleController {
    private final VehicleService vehicleService;

    public VehicleController(VehicleService vehicleService) {
        this.vehicleService = vehicleService;
    }

    @GetMapping("/admin/vehicles")
    public ApiResponse<PageResponse<VehicleInfoDto>> queryVehicles(
            @RequestParam(required = false) Integer subjectType,
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false, defaultValue = "1") Integer pageNo,
            @RequestParam(required = false, defaultValue = "20") Integer pageSize) {
        return ApiResponse.success(
                vehicleService.queryVehicles(subjectType, status, keyword, pageNo, pageSize),
                RequestContext.getRequestId());
    }

    @PostMapping("/admin/vehicles")
    public ApiResponse<VehicleInfoDto> createVehicle(@Valid @RequestBody CreateVehicleRequest request) {
        return ApiResponse.success(vehicleService.createVehicle(request), RequestContext.getRequestId());
    }

    @PutMapping("/admin/vehicles/{id}")
    public ApiResponse<VehicleInfoDto> updateVehicle(
            @PathVariable Long id,
            @Valid @RequestBody UpdateVehicleRequest request) {
        return ApiResponse.success(vehicleService.updateVehicle(id, request), RequestContext.getRequestId());
    }

    @PatchMapping("/admin/vehicles/{id}/status")
    public ApiResponse<VehicleStatusResponse> updateVehicleStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateVehicleStatusRequest request) {
        return ApiResponse.success(vehicleService.updateVehicleStatus(id, request.getStatus()), RequestContext.getRequestId());
    }

    @GetMapping("/admin/instructor-vehicles")
    public ApiResponse<PageResponse<InstructorVehicleBindingDto>> queryBindings(
            @RequestParam(required = false) Long instructorId,
            @RequestParam(required = false) Long vehicleId,
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false, defaultValue = "1") Integer pageNo,
            @RequestParam(required = false, defaultValue = "20") Integer pageSize) {
        return ApiResponse.success(
                vehicleService.queryBindings(instructorId, vehicleId, status, pageNo, pageSize),
                RequestContext.getRequestId());
    }

    @PostMapping("/admin/instructor-vehicles")
    public ApiResponse<InstructorVehicleBindingDto> createBinding(
            @Valid @RequestBody CreateInstructorVehicleBindingRequest request) {
        return ApiResponse.success(vehicleService.createBinding(request), RequestContext.getRequestId());
    }

    @PatchMapping("/admin/instructor-vehicles/{id}/status")
    public ApiResponse<InstructorVehicleBindingStatusResponse> updateBindingStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateInstructorVehicleBindingStatusRequest request) {
        return ApiResponse.success(vehicleService.updateBindingStatus(id, request), RequestContext.getRequestId());
    }

    @GetMapping("/admin/vehicle-maintenances")
    public ApiResponse<PageResponse<VehicleMaintenanceDto>> queryMaintenances(
            @RequestParam(required = false) Long vehicleId,
            @RequestParam(required = false) Integer maintenanceStatus,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate dateFrom,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate dateTo,
            @RequestParam(required = false, defaultValue = "1") Integer pageNo,
            @RequestParam(required = false, defaultValue = "20") Integer pageSize) {
        LocalDateTime from = dateFrom == null ? null : dateFrom.atStartOfDay();
        LocalDateTime to = dateTo == null ? null : dateTo.atTime(23, 59, 59);
        return ApiResponse.success(
                vehicleService.queryMaintenances(vehicleId, maintenanceStatus, from, to, pageNo, pageSize),
                RequestContext.getRequestId());
    }

    @PostMapping("/admin/vehicle-maintenances")
    public ApiResponse<VehicleMaintenanceDto> createMaintenance(
            @Valid @RequestBody CreateVehicleMaintenanceRequest request) {
        return ApiResponse.success(
                vehicleService.createMaintenance(SecurityUtil.currentUserId(), request),
                RequestContext.getRequestId());
    }

    @PatchMapping("/admin/vehicle-maintenances/{id}/start")
    public ApiResponse<MaintenanceStatusResponse> startMaintenance(
            @PathVariable Long id,
            @Valid @RequestBody StartVehicleMaintenanceRequest request) {
        return ApiResponse.success(vehicleService.startMaintenance(id, request), RequestContext.getRequestId());
    }

    @PatchMapping("/admin/vehicle-maintenances/{id}/complete")
    public ApiResponse<MaintenanceStatusResponse> completeMaintenance(
            @PathVariable Long id,
            @Valid @RequestBody CompleteVehicleMaintenanceRequest request) {
        return ApiResponse.success(vehicleService.completeMaintenance(id, request), RequestContext.getRequestId());
    }
}
