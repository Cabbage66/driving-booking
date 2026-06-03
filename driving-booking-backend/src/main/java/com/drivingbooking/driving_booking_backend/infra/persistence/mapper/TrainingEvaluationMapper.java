package com.drivingbooking.driving_booking_backend.infra.persistence.mapper;

import com.drivingbooking.driving_booking_backend.infra.persistence.entity.InstructorRatingAggRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.TrainingEvaluationEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.TrainingEvaluationViewRow;
import java.time.LocalDateTime;
import java.util.List;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface TrainingEvaluationMapper {

    @Insert("""
            INSERT INTO training_evaluation (
              appointment_id, student_id, instructor_id, vehicle_id, teaching_rating,
              vehicle_rating, service_rating, content, is_anonymous
            ) VALUES (
              #{appointmentId}, #{studentId}, #{instructorId}, #{vehicleId}, #{teachingRating},
              #{vehicleRating}, #{serviceRating}, #{content}, #{isAnonymous}
            )
            """)
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(TrainingEvaluationEntity entity);

    @Select("SELECT * FROM training_evaluation WHERE appointment_id = #{appointmentId} LIMIT 1")
    TrainingEvaluationEntity findByAppointmentId(@Param("appointmentId") Long appointmentId);

    @Select("""
            SELECT
              ROUND(AVG(service_rating), 2) AS average_rating,
              COUNT(1) AS total_rating_count
            FROM training_evaluation
            WHERE instructor_id = #{instructorId}
            """)
    InstructorRatingAggRow calcInstructorRating(@Param("instructorId") Long instructorId);

    @Select("""
            <script>
            SELECT
              e.id,
              e.appointment_id,
              e.student_id,
              su.real_name AS student_name,
              e.instructor_id,
              e.vehicle_id,
              e.teaching_rating,
              e.vehicle_rating,
              e.service_rating,
              e.content,
              e.is_anonymous,
              e.created_at
            FROM training_evaluation e
            INNER JOIN student_profile sp ON e.student_id = sp.id
            INNER JOIN sys_user su ON sp.user_id = su.id
            WHERE e.instructor_id = #{instructorId}
              <if test='dateFrom != null'>AND e.created_at &gt;= #{dateFrom}</if>
              <if test='dateTo != null'>AND e.created_at &lt;= #{dateTo}</if>
            ORDER BY e.created_at DESC
            LIMIT #{limit} OFFSET #{offset}
            </script>
            """)
    List<TrainingEvaluationViewRow> queryByInstructor(
            @Param("instructorId") Long instructorId,
            @Param("dateFrom") LocalDateTime dateFrom,
            @Param("dateTo") LocalDateTime dateTo,
            @Param("offset") int offset,
            @Param("limit") int limit);

    @Select("""
            <script>
            SELECT COUNT(1)
            FROM training_evaluation e
            WHERE e.instructor_id = #{instructorId}
              <if test='dateFrom != null'>AND e.created_at &gt;= #{dateFrom}</if>
              <if test='dateTo != null'>AND e.created_at &lt;= #{dateTo}</if>
            </script>
            """)
    long countByInstructor(
            @Param("instructorId") Long instructorId,
            @Param("dateFrom") LocalDateTime dateFrom,
            @Param("dateTo") LocalDateTime dateTo);
}
