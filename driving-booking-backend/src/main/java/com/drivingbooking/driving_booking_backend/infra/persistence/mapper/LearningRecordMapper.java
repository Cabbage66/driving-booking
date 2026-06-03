package com.drivingbooking.driving_booking_backend.infra.persistence.mapper;

import com.drivingbooking.driving_booking_backend.infra.persistence.entity.LearningRecordEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.LearningSummaryRow;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;
import org.apache.ibatis.annotations.Delete;

@Mapper
public interface LearningRecordMapper {

    @Select("SELECT * FROM learning_record WHERE student_id = #{studentId} AND material_id = #{materialId} LIMIT 1")
    LearningRecordEntity findByStudentAndMaterial(@Param("studentId") Long studentId, @Param("materialId") Long materialId);

    @Insert("""
            INSERT INTO learning_record(
              student_id, material_id, study_status, progress_percent, study_duration_seconds, last_study_time
            ) VALUES (
              #{studentId}, #{materialId}, #{studyStatus}, #{progressPercent}, #{studyDurationSeconds}, #{lastStudyTime}
            )
            """)
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(LearningRecordEntity entity);

    @Update("""
            UPDATE learning_record
            SET study_status = #{studyStatus},
                progress_percent = #{progressPercent},
                study_duration_seconds = #{studyDurationSeconds},
                last_study_time = #{lastStudyTime},
                updated_at = NOW()
            WHERE id = #{id}
            """)
    int update(LearningRecordEntity entity);

    @Delete("DELETE FROM learning_record WHERE material_id = #{materialId}")
    int deleteByMaterialId(@Param("materialId") Long materialId);

    @Select("""
            <script>
            SELECT
              COUNT(DISTINCT m.id) AS total_materials,
              COALESCE(SUM(CASE WHEN r.study_status = 2 THEN 1 ELSE 0 END), 0) AS completed_materials,
              COALESCE(SUM(r.study_duration_seconds), 0) AS total_study_duration_seconds,
              CASE WHEN COUNT(DISTINCT m.id) = 0 THEN 0
                   ELSE ROUND(COALESCE(SUM(CASE WHEN r.study_status = 2 THEN 1 ELSE 0 END), 0) * 100.0 / COUNT(DISTINCT m.id), 2)
              END AS completion_rate
            FROM learning_material m
            LEFT JOIN learning_record r ON r.material_id = m.id AND r.student_id = #{studentId}
            WHERE m.status = 1
              <if test='subjectType != null'>AND m.subject_type = #{subjectType}</if>
            </script>
            """)
    LearningSummaryRow summary(@Param("studentId") Long studentId, @Param("subjectType") Integer subjectType);
}
