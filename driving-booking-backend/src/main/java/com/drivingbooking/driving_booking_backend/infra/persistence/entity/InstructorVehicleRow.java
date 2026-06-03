package com.drivingbooking.driving_booking_backend.infra.persistence.entity;

import java.math.BigDecimal;
import java.time.LocalDate;
import lombok.Data;

@Data
public class InstructorVehicleRow {
    private Long instructorId;
    private Long vehicleId;
    private String plateNo;
    private String vehicleModel;
    private String brand;
    private Integer subjectType;
    private Integer seatCount;
    private LocalDate purchaseDate;
    private Integer status;
    private BigDecimal currentMileage;
    private String remark;
    private Integer isPrimary;
}
