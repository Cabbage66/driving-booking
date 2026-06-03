package com.drivingbooking.driving_booking_backend.modules.practice.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;
import lombok.Data;

@Data
public class SubmitMockExamRequest {
    @Valid
    @NotEmpty
    private List<MockExamAnswerItemRequest> answers;
}
