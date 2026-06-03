package com.drivingbooking.driving_booking_backend.modules.practice.dto;

import java.util.List;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class PracticeQuestionsResponse {
    private List<QuestionDto> questions;
}
