package com.drivingbooking.driving_booking_backend.modules.learning.dto;

import java.util.ArrayList;
import java.util.List;
import lombok.Data;

@Data
public class LearningCategoryDto {
    private Long id;
    private Long parentId;
    private String categoryName;
    private Integer sortNo;
    private Integer status;
    private List<LearningCategoryDto> children = new ArrayList<>();
}
