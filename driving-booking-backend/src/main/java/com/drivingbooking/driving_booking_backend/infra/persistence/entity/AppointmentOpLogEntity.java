package com.drivingbooking.driving_booking_backend.infra.persistence.entity;

import java.time.LocalDateTime;
import lombok.Data;

@Data
public class AppointmentOpLogEntity {
    private Long id;
    private Long appointmentId;
    private Long operatorUserId;
    private String actionType;
    private Integer beforeStatus;
    private Integer afterStatus;
    private String note;
    private LocalDateTime createdAt;
}
