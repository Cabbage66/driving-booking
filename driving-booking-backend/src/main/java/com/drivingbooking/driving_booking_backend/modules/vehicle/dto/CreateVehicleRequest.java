package com.drivingbooking.driving_booking_backend.modules.vehicle.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;
import lombok.Data;

@Data
public class CreateVehicleRequest {
    @NotBlank
    private String plateNo;

    @NotBlank
    private String vehicleModel;

    private String brand;

    @NotNull
    private Integer subjectType;

    private Integer seatCount;
    private LocalDate purchaseDate;
    private Integer status;
    private BigDecimal currentMileage;
    private String remark;
}
