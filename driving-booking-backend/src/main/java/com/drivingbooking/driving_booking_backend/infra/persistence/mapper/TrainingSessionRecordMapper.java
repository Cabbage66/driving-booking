package com.drivingbooking.driving_booking_backend.infra.persistence.mapper;

import com.drivingbooking.driving_booking_backend.infra.persistence.entity.TrainingSessionRecordEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.TrainingSessionViewRow;
import java.time.LocalDateTime;
import java.util.List;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface TrainingSessionRecordMapper {

    @Insert("""
            INSERT INTO training_session_record (
              appointment_id, student_id, instructor_id, vehicle_id, subject_type,
              start_time, end_time, duration_minutes, performance_comment, deduction_items,
              mastery_level, added_hours
            ) VALUES (
              #{appointmentId}, #{studentId}, #{instructorId}, #{vehicleId}, #{subjectType},
              #{startTime}, #{endTime}, #{durationMinutes}, #{performanceComment}, #{deductionItems},
              #{masteryLevel}, #{addedHours}
            )
            """)
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(TrainingSessionRecordEntity entity);

    @Select("SELECT * FROM training_session_record WHERE appointment_id = #{appointmentId} LIMIT 1")
    TrainingSessionRecordEntity findByAppointmentId(@Param("appointmentId") Long appointmentId);

    @Select("""
            <script>
            SELECT
              ts.id,
              ts.appointment_id,
              ts.student_id,
              su.real_name AS student_name,
              ts.instructor_id,
              ts.vehicle_id,
              ts.subject_type,
              ts.start_time,
              ts.end_time,
              ts.duration_minutes,
              ts.performance_comment,
              ts.deduction_items,
              ts.mastery_level,
              ts.added_hours,
              ts.created_at
            FROM training_session_record ts
            INNER JOIN student_profile sp ON ts.student_id = sp.id
            INNER JOIN sys_user su ON sp.user_id = su.id
            WHERE ts.instructor_id = #{instructorId}
              <if test='studentId != null'>AND ts.student_id = #{studentId}</if>
              <if test='subjectType != null'>AND ts.subject_type = #{subjectType}</if>
              <if test='dateFrom != null'>AND ts.start_time &gt;= #{dateFrom}</if>
              <if test='dateTo != null'>AND ts.end_time &lt;= #{dateTo}</if>
            ORDER BY ts.start_time DESC
            LIMIT #{limit} OFFSET #{offset}
            </script>
            """)
    List<TrainingSessionViewRow> queryByInstructor(
            @Param("instructorId") Long instructorId,
            @Param("studentId") Long studentId,
            @Param("subjectType") Integer subjectType,
            @Param("dateFrom") LocalDateTime dateFrom,
            @Param("dateTo") LocalDateTime dateTo,
            @Param("offset") int offset,
            @Param("limit") int limit);

    @Select("""
            <script>
            SELECT COUNT(1)
            FROM training_session_record ts
            WHERE ts.instructor_id = #{instructorId}
              <if test='studentId != null'>AND ts.student_id = #{studentId}</if>
              <if test='subjectType != null'>AND ts.subject_type = #{subjectType}</if>
              <if test='dateFrom != null'>AND ts.start_time &gt;= #{dateFrom}</if>
              <if test='dateTo != null'>AND ts.end_time &lt;= #{dateTo}</if>
            </script>
            """)
    long countByInstructor(
            @Param("instructorId") Long instructorId,
            @Param("studentId") Long studentId,
            @Param("subjectType") Integer subjectType,
            @Param("dateFrom") LocalDateTime dateFrom,
            @Param("dateTo") LocalDateTime dateTo);
}
