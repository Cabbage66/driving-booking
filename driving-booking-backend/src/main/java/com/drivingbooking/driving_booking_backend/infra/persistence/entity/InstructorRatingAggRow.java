package com.drivingbooking.driving_booking_backend.infra.persistence.entity;

import java.math.BigDecimal;
import lombok.Data;

@Data
public class InstructorRatingAggRow {
    private BigDecimal averageRating;
    private Integer totalRatingCount;
}
