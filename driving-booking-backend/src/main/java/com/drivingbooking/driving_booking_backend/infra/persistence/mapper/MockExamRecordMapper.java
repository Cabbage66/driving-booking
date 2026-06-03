package com.drivingbooking.driving_booking_backend.infra.persistence.mapper;

import com.drivingbooking.driving_booking_backend.infra.persistence.entity.MockExamRecordEntity;
import java.util.List;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface MockExamRecordMapper {

    @Insert("""
            INSERT INTO mock_exam_record(
              student_id, subject_type, start_time, submit_time, duration_seconds, total_score,
              obtained_score, is_passed, exam_status, question_count, questions_json, answers_json, wrong_questions_json
            ) VALUES (
              #{studentId}, #{subjectType}, #{startTime}, #{submitTime}, #{durationSeconds}, #{totalScore},
              #{obtainedScore}, #{isPassed}, #{examStatus}, #{questionCount}, #{questionsJson}, #{answersJson}, #{wrongQuestionsJson}
            )
            """)
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(MockExamRecordEntity entity);

    @Select("SELECT * FROM mock_exam_record WHERE id = #{id} LIMIT 1")
    MockExamRecordEntity findById(@Param("id") Long id);

    @Select("SELECT * FROM mock_exam_record WHERE id = #{id} FOR UPDATE")
    MockExamRecordEntity findByIdForUpdate(@Param("id") Long id);

    @Update("""
            UPDATE mock_exam_record
            SET submit_time = #{submitTime},
                obtained_score = #{obtainedScore},
                is_passed = #{isPassed},
                exam_status = #{examStatus},
                answers_json = #{answersJson},
                wrong_questions_json = #{wrongQuestionsJson},
                updated_at = NOW()
            WHERE id = #{id}
            """)
    int updateSubmit(MockExamRecordEntity entity);

    @Select("""
            <script>
            SELECT * FROM mock_exam_record
            WHERE student_id = #{studentId}
              <if test='subjectType != null'>AND subject_type = #{subjectType}</if>
            ORDER BY id DESC
            LIMIT #{limit} OFFSET #{offset}
            </script>
            """)
    List<MockExamRecordEntity> queryHistory(
            @Param("studentId") Long studentId,
            @Param("subjectType") Integer subjectType,
            @Param("offset") int offset,
            @Param("limit") int limit);

    @Select("""
            <script>
            SELECT COUNT(1) FROM mock_exam_record
            WHERE student_id = #{studentId}
              <if test='subjectType != null'>AND subject_type = #{subjectType}</if>
            </script>
            """)
    long countHistory(@Param("studentId") Long studentId, @Param("subjectType") Integer subjectType);
}
