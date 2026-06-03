package com.drivingbooking.driving_booking_backend.infra.persistence.entity;

import lombok.Data;

@Data
public class DashboardTrendPointRow {
    private String date;
    private Integer value;
}
