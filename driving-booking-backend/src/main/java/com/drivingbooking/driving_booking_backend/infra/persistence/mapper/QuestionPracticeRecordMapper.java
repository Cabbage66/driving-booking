package com.drivingbooking.driving_booking_backend.infra.persistence.mapper;

import com.drivingbooking.driving_booking_backend.infra.persistence.entity.QuestionPracticeRecordEntity;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;

@Mapper
public interface QuestionPracticeRecordMapper {

    @Insert("""
            INSERT INTO question_practice_record(
              student_id, question_id, practice_mode, student_answer, is_correct, spend_seconds, answer_time
            ) VALUES (
              #{studentId}, #{questionId}, #{practiceMode}, #{studentAnswer}, #{isCorrect}, #{spendSeconds}, #{answerTime}
            )
            """)
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(QuestionPracticeRecordEntity entity);
}
