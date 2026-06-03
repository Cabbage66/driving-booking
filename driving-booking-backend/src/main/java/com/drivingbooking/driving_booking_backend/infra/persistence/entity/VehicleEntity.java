package com.drivingbooking.driving_booking_backend.infra.persistence.entity;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import lombok.Data;

@Data
public class VehicleEntity {
    private Long id;
    private String plateNo;
    private String vehicleModel;
    private String brand;
    private Integer subjectType;
    private Integer seatCount;
    private LocalDate purchaseDate;
    private Integer status;
    private BigDecimal currentMileage;
    private String remark;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
