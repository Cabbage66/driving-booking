package com.drivingbooking.driving_booking_backend.modules.practice.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateQuestionRequest {
    @NotNull
    @Min(1)
    @Max(3)
    private Integer questionType;

    @NotNull
    @Min(1)
    @Max(4)
    private Integer subjectType;

    private Long chapterId;
    private Integer difficultyLevel;

    @NotBlank
    private String content;

    private String optionA;
    private String optionB;
    private String optionC;
    private String optionD;

    @NotBlank
    private String correctAnswer;

    private String explanation;
    private String imageUrl;
    private Integer status;
}
