package com.drivingbooking.driving_booking_backend.infra.persistence.mapper;

import com.drivingbooking.driving_booking_backend.infra.persistence.entity.AppointmentViewRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.TrainingAppointmentEntity;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface TrainingAppointmentMapper {

    @Insert("""
            INSERT INTO training_appointment (
              appointment_no, student_id, instructor_id, vehicle_id, schedule_id, subject_type,
              appointment_date, start_time, end_time, status, confirm_type, confirm_time,
              cancel_time, cancel_by, cancel_reason
            ) VALUES (
              #{appointmentNo}, #{studentId}, #{instructorId}, #{vehicleId}, #{scheduleId}, #{subjectType},
              #{appointmentDate}, #{startTime}, #{endTime}, #{status}, #{confirmType}, #{confirmTime},
              #{cancelTime}, #{cancelBy}, #{cancelReason}
            )
            """)
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(TrainingAppointmentEntity entity);

    @Select("SELECT * FROM training_appointment WHERE id = #{id} LIMIT 1")
    TrainingAppointmentEntity findById(@Param("id") Long id);

    @Select("SELECT * FROM training_appointment WHERE id = #{id} FOR UPDATE")
    TrainingAppointmentEntity findByIdForUpdate(@Param("id") Long id);

    @Select("""
            SELECT
              a.id,
              a.appointment_no,
              a.student_id,
              su.real_name AS student_name,
              a.instructor_id,
              iu.real_name AS instructor_name,
              a.vehicle_id,
              v.plate_no,
              a.schedule_id,
              a.subject_type,
              a.appointment_date,
              a.start_time,
              a.end_time,
              a.status,
              a.confirm_type,
              a.confirm_time,
              a.cancel_time,
              a.cancel_by,
              a.cancel_reason,
              a.created_at
            FROM training_appointment a
            INNER JOIN student_profile sp ON a.student_id = sp.id
            INNER JOIN sys_user su ON sp.user_id = su.id
            INNER JOIN instructor_profile ip ON a.instructor_id = ip.id
            INNER JOIN sys_user iu ON ip.user_id = iu.id
            INNER JOIN vehicle v ON a.vehicle_id = v.id
            WHERE a.id = #{id}
            LIMIT 1
            """)
    AppointmentViewRow findViewById(@Param("id") Long id);

    @Select("""
            SELECT COUNT(1)
            FROM training_appointment
            WHERE student_id = #{studentId}
              AND status IN (1, 2)
              AND start_time < #{endTime}
              AND end_time > #{startTime}
            """)
    long countStudentOverlap(
            @Param("studentId") Long studentId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    @Select("SELECT COUNT(1) FROM training_appointment WHERE schedule_id = #{scheduleId}")
    long countBySchedule(@Param("scheduleId") Long scheduleId);

    @Update("""
            UPDATE training_appointment
            SET status = #{status},
                confirm_time = #{confirmTime},
                updated_at = NOW()
            WHERE id = #{appointmentId}
            """)
    int updateConfirm(
            @Param("appointmentId") Long appointmentId,
            @Param("status") Integer status,
            @Param("confirmTime") LocalDateTime confirmTime);

    @Update("""
            UPDATE training_appointment
            SET status = #{status},
                cancel_time = #{cancelTime},
                cancel_by = #{cancelBy},
                cancel_reason = #{cancelReason},
                updated_at = NOW()
            WHERE id = #{appointmentId}
            """)
    int updateCancelOrReject(
            @Param("appointmentId") Long appointmentId,
            @Param("status") Integer status,
            @Param("cancelTime") LocalDateTime cancelTime,
            @Param("cancelBy") Integer cancelBy,
            @Param("cancelReason") String cancelReason);

    @Update("""
            UPDATE training_appointment
            SET status = #{status}, updated_at = NOW()
            WHERE id = #{appointmentId}
            """)
    int updateStatus(@Param("appointmentId") Long appointmentId, @Param("status") Integer status);

    @Select("""
            <script>
            SELECT
              a.id,
              a.appointment_no,
              a.student_id,
              su.real_name AS student_name,
              a.instructor_id,
              iu.real_name AS instructor_name,
              a.vehicle_id,
              v.plate_no,
              a.schedule_id,
              a.subject_type,
              a.appointment_date,
              a.start_time,
              a.end_time,
              a.status,
              a.confirm_type,
              a.confirm_time,
              a.cancel_time,
              a.cancel_by,
              a.cancel_reason,
              a.created_at
            FROM training_appointment a
            INNER JOIN student_profile sp ON a.student_id = sp.id
            INNER JOIN sys_user su ON sp.user_id = su.id
            INNER JOIN instructor_profile ip ON a.instructor_id = ip.id
            INNER JOIN sys_user iu ON ip.user_id = iu.id
            INNER JOIN vehicle v ON a.vehicle_id = v.id
            WHERE a.student_id = #{studentId}
              <if test='status != null'>AND a.status = #{status}</if>
              <if test='dateFrom != null'>AND a.appointment_date &gt;= #{dateFrom}</if>
              <if test='dateTo != null'>AND a.appointment_date &lt;= #{dateTo}</if>
            ORDER BY a.start_time DESC
            LIMIT #{limit} OFFSET #{offset}
            </script>
            """)
    List<AppointmentViewRow> queryByStudent(
            @Param("studentId") Long studentId,
            @Param("status") Integer status,
            @Param("dateFrom") LocalDate dateFrom,
            @Param("dateTo") LocalDate dateTo,
            @Param("offset") int offset,
            @Param("limit") int limit);

    @Select("""
            <script>
            SELECT COUNT(1)
            FROM training_appointment a
            WHERE a.student_id = #{studentId}
              <if test='status != null'>AND a.status = #{status}</if>
              <if test='dateFrom != null'>AND a.appointment_date &gt;= #{dateFrom}</if>
              <if test='dateTo != null'>AND a.appointment_date &lt;= #{dateTo}</if>
            </script>
            """)
    long countByStudent(
            @Param("studentId") Long studentId,
            @Param("status") Integer status,
            @Param("dateFrom") LocalDate dateFrom,
            @Param("dateTo") LocalDate dateTo);

    @Select("""
            <script>
            SELECT
              a.id,
              a.appointment_no,
              a.student_id,
              su.real_name AS student_name,
              a.instructor_id,
              iu.real_name AS instructor_name,
              a.vehicle_id,
              v.plate_no,
              a.schedule_id,
              a.subject_type,
              a.appointment_date,
              a.start_time,
              a.end_time,
              a.status,
              a.confirm_type,
              a.confirm_time,
              a.cancel_time,
              a.cancel_by,
              a.cancel_reason,
              a.created_at
            FROM training_appointment a
            INNER JOIN student_profile sp ON a.student_id = sp.id
            INNER JOIN sys_user su ON sp.user_id = su.id
            INNER JOIN instructor_profile ip ON a.instructor_id = ip.id
            INNER JOIN sys_user iu ON ip.user_id = iu.id
            INNER JOIN vehicle v ON a.vehicle_id = v.id
            WHERE a.instructor_id = #{instructorId}
              <if test='status != null'>AND a.status = #{status}</if>
              <if test='dateFrom != null'>AND a.appointment_date &gt;= #{dateFrom}</if>
              <if test='dateTo != null'>AND a.appointment_date &lt;= #{dateTo}</if>
            ORDER BY a.start_time DESC
            LIMIT #{limit} OFFSET #{offset}
            </script>
            """)
    List<AppointmentViewRow> queryByInstructor(
            @Param("instructorId") Long instructorId,
            @Param("status") Integer status,
            @Param("dateFrom") LocalDate dateFrom,
            @Param("dateTo") LocalDate dateTo,
            @Param("offset") int offset,
            @Param("limit") int limit);

    @Select("""
            <script>
            SELECT COUNT(1)
            FROM training_appointment a
            WHERE a.instructor_id = #{instructorId}
              <if test='status != null'>AND a.status = #{status}</if>
              <if test='dateFrom != null'>AND a.appointment_date &gt;= #{dateFrom}</if>
              <if test='dateTo != null'>AND a.appointment_date &lt;= #{dateTo}</if>
            </script>
            """)
    long countByInstructor(
            @Param("instructorId") Long instructorId,
            @Param("status") Integer status,
            @Param("dateFrom") LocalDate dateFrom,
            @Param("dateTo") LocalDate dateTo);

    @Select("""
            <script>
            SELECT
              a.id,
              a.appointment_no,
              a.student_id,
              su.real_name AS student_name,
              a.instructor_id,
              iu.real_name AS instructor_name,
              a.vehicle_id,
              v.plate_no,
              a.schedule_id,
              a.subject_type,
              a.appointment_date,
              a.start_time,
              a.end_time,
              a.status,
              a.confirm_type,
              a.confirm_time,
              a.cancel_time,
              a.cancel_by,
              a.cancel_reason,
              a.created_at
            FROM training_appointment a
            INNER JOIN student_profile sp ON a.student_id = sp.id
            INNER JOIN sys_user su ON sp.user_id = su.id
            INNER JOIN instructor_profile ip ON a.instructor_id = ip.id
            INNER JOIN sys_user iu ON ip.user_id = iu.id
            INNER JOIN vehicle v ON a.vehicle_id = v.id
            LEFT JOIN training_evaluation e ON e.appointment_id = a.id
            WHERE a.student_id = #{studentId}
              AND a.status = 3
              AND e.id IS NULL
            ORDER BY a.start_time DESC
            LIMIT #{limit} OFFSET #{offset}
            </script>
            """)
    List<AppointmentViewRow> queryPendingEvaluationsByStudent(
            @Param("studentId") Long studentId,
            @Param("offset") int offset,
            @Param("limit") int limit);

    @Select("""
            SELECT COUNT(1)
            FROM training_appointment a
            LEFT JOIN training_evaluation e ON e.appointment_id = a.id
            WHERE a.student_id = #{studentId}
              AND a.status = 3
              AND e.id IS NULL
            """)
    long countPendingEvaluationsByStudent(@Param("studentId") Long studentId);
}
