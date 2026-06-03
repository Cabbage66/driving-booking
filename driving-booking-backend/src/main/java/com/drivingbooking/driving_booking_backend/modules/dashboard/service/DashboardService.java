package com.drivingbooking.driving_booking_backend.modules.dashboard.service;

import com.drivingbooking.driving_booking_backend.infra.persistence.entity.DashboardInstructorHeatRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.DashboardOverviewRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.DashboardPassRateRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.DashboardTrendPointRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.DashboardVehicleUsageRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.DashboardMapper;
import com.drivingbooking.driving_booking_backend.modules.dashboard.dto.DashboardInstructorHeatDto;
import com.drivingbooking.driving_booking_backend.modules.dashboard.dto.DashboardOverviewDto;
import com.drivingbooking.driving_booking_backend.modules.dashboard.dto.DashboardSubjectPassRateDto;
import com.drivingbooking.driving_booking_backend.modules.dashboard.dto.DashboardTrendPointDto;
import com.drivingbooking.driving_booking_backend.modules.dashboard.dto.DashboardVehicleUsageDto;
import com.drivingbooking.driving_booking_backend.modules.dashboard.dto.EnrollmentTrendResponse;
import com.drivingbooking.driving_booking_backend.modules.dashboard.dto.InstructorHeatResponse;
import com.drivingbooking.driving_booking_backend.modules.dashboard.dto.PassRateResponse;
import com.drivingbooking.driving_booking_backend.modules.dashboard.dto.VehicleUsageResponse;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;

@Service
public class DashboardService {
    private final DashboardMapper dashboardMapper;

    public DashboardService(DashboardMapper dashboardMapper) {
        this.dashboardMapper = dashboardMapper;
    }

    public DashboardOverviewDto overview(LocalDate dateFrom, LocalDate dateTo) {
        LocalDateTime start = dateFrom.atStartOfDay();
        LocalDateTime end = dateTo.atTime(23, 59, 59);
        DashboardOverviewRow row = dashboardMapper.overview(start, end);
        DashboardOverviewDto dto = new DashboardOverviewDto();
        dto.setNewStudentCount(row == null || row.getNewStudentCount() == null ? 0 : row.getNewStudentCount());
        dto.setActiveStudentCount(row == null || row.getActiveStudentCount() == null ? 0 : row.getActiveStudentCount());
        dto.setTodayAppointments(row == null || row.getTodayAppointments() == null ? 0 : row.getTodayAppointments());
        dto.setCompletedAppointments(row == null || row.getCompletedAppointments() == null ? 0 : row.getCompletedAppointments());
        dto.setPassRate(row == null ? java.math.BigDecimal.ZERO : row.getPassRate());
        return dto;
    }

    public EnrollmentTrendResponse enrollmentTrend(LocalDate dateFrom, LocalDate dateTo, String groupBy) {
        LocalDateTime start = dateFrom.atStartOfDay();
        LocalDateTime end = dateTo.atTime(23, 59, 59);
        List<DashboardTrendPointRow> rows = "week".equalsIgnoreCase(groupBy)
                ? dashboardMapper.enrollmentTrendByWeek(start, end)
                : dashboardMapper.enrollmentTrendByDay(start, end);
        List<DashboardTrendPointDto> points = rows.stream().map(this::toTrendDto).collect(Collectors.toList());
        return EnrollmentTrendResponse.builder().points(points).build();
    }

    public PassRateResponse passRate(LocalDate dateFrom, LocalDate dateTo) {
        LocalDateTime start = dateFrom.atStartOfDay();
        LocalDateTime end = dateTo.atTime(23, 59, 59);
        List<DashboardSubjectPassRateDto> list = dashboardMapper.passRates(start, end)
                .stream()
                .map(this::toPassRateDto)
                .collect(Collectors.toList());
        return PassRateResponse.builder().subjectPassRates(list).build();
    }

    public InstructorHeatResponse instructorHeat(LocalDate dateFrom, LocalDate dateTo, Integer topN) {
        int top = topN == null || topN <= 0 ? 10 : topN;
        LocalDateTime start = dateFrom.atStartOfDay();
        LocalDateTime end = dateTo.atTime(23, 59, 59);
        List<DashboardInstructorHeatDto> list = dashboardMapper.instructorHeat(start, end, top)
                .stream()
                .map(this::toInstructorHeatDto)
                .collect(Collectors.toList());
        return InstructorHeatResponse.builder().rank(list).build();
    }

    public VehicleUsageResponse vehicleUsage(LocalDate dateFrom, LocalDate dateTo) {
        LocalDateTime start = dateFrom.atStartOfDay();
        LocalDateTime end = dateTo.atTime(23, 59, 59);
        List<DashboardVehicleUsageDto> list = dashboardMapper.vehicleUsage(start, end)
                .stream()
                .map(this::toVehicleUsageDto)
                .collect(Collectors.toList());
        return VehicleUsageResponse.builder().items(list).build();
    }

    private DashboardTrendPointDto toTrendDto(DashboardTrendPointRow row) {
        DashboardTrendPointDto dto = new DashboardTrendPointDto();
        dto.setDate(row.getDate());
        dto.setValue(row.getValue());
        return dto;
    }

    private DashboardSubjectPassRateDto toPassRateDto(DashboardPassRateRow row) {
        DashboardSubjectPassRateDto dto = new DashboardSubjectPassRateDto();
        dto.setSubjectType(row.getSubjectType());
        dto.setPassCount(row.getPassCount());
        dto.setTotalCount(row.getTotalCount());
        dto.setPassRate(row.getPassRate());
        return dto;
    }

    private DashboardInstructorHeatDto toInstructorHeatDto(DashboardInstructorHeatRow row) {
        DashboardInstructorHeatDto dto = new DashboardInstructorHeatDto();
        dto.setInstructorId(row.getInstructorId());
        dto.setInstructorName(row.getInstructorName());
        dto.setAppointmentCount(row.getAppointmentCount());
        dto.setCompletionCount(row.getCompletionCount());
        dto.setAverageRating(row.getAverageRating());
        return dto;
    }

    private DashboardVehicleUsageDto toVehicleUsageDto(DashboardVehicleUsageRow row) {
        DashboardVehicleUsageDto dto = new DashboardVehicleUsageDto();
        dto.setVehicleId(row.getVehicleId());
        dto.setPlateNo(row.getPlateNo());
        dto.setTotalHours(row.getTotalHours());
        if (row.getPeakSlots() == null || row.getPeakSlots().isBlank()) {
            dto.setPeakSlots(List.of());
        } else {
            dto.setPeakSlots(Arrays.stream(row.getPeakSlots().split(",")).toList());
        }
        return dto;
    }
}
