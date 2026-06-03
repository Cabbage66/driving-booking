package com.drivingbooking.driving_booking_backend.modules.practice.dto;

import java.util.List;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class MockExamSubmitResponse {
    private Long examId;
    private Integer obtainedScore;
    private Integer totalScore;
    private Integer isPassed;
    private List<MockExamWrongQuestionDto> wrongQuestions;
}
