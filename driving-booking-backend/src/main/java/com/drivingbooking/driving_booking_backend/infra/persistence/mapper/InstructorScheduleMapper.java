package com.drivingbooking.driving_booking_backend.infra.persistence.mapper;

import com.drivingbooking.driving_booking_backend.infra.persistence.entity.InstructorScheduleEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.ScheduleViewRow;
import java.time.LocalDate;
import java.util.List;
import org.apache.ibatis.annotations.Delete;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface InstructorScheduleMapper {

    @Insert("""
            INSERT INTO instructor_schedule (
              instructor_id, vehicle_id, subject_type, schedule_date, start_time, end_time,
              max_student_count, reserved_count, schedule_status, auto_confirm
            ) VALUES (
              #{instructorId}, #{vehicleId}, #{subjectType}, #{scheduleDate}, #{startTime}, #{endTime},
              #{maxStudentCount}, #{reservedCount}, #{scheduleStatus}, #{autoConfirm}
            )
            """)
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(InstructorScheduleEntity entity);

    @Select("SELECT * FROM instructor_schedule WHERE id = #{id} LIMIT 1")
    InstructorScheduleEntity findById(@Param("id") Long id);

    @Select("SELECT * FROM instructor_schedule WHERE id = #{id} FOR UPDATE")
    InstructorScheduleEntity findByIdForUpdate(@Param("id") Long id);

    @Select("""
            SELECT
              s.id,
              s.instructor_id,
              u.real_name AS instructor_name,
              s.vehicle_id,
              v.plate_no,
              s.subject_type,
              s.schedule_date,
              s.start_time,
              s.end_time,
              s.max_student_count,
              s.reserved_count,
              s.schedule_status,
              s.auto_confirm
            FROM instructor_schedule s
            INNER JOIN instructor_profile ip ON s.instructor_id = ip.id
            INNER JOIN sys_user u ON ip.user_id = u.id
            INNER JOIN vehicle v ON s.vehicle_id = v.id
            WHERE s.id = #{id}
            LIMIT 1
            """)
    ScheduleViewRow findViewById(@Param("id") Long id);

    @Update("""
            <script>
            UPDATE instructor_schedule
            <set>
              <if test='vehicleId != null'>vehicle_id = #{vehicleId},</if>
              <if test='startTime != null'>start_time = #{startTime},</if>
              <if test='endTime != null'>end_time = #{endTime},</if>
              <if test='maxStudentCount != null'>max_student_count = #{maxStudentCount},</if>
              <if test='autoConfirm != null'>auto_confirm = #{autoConfirm},</if>
              <if test='reservedCount != null'>reserved_count = #{reservedCount},</if>
              <if test='scheduleStatus != null'>schedule_status = #{scheduleStatus},</if>
              updated_at = NOW()
            </set>
            WHERE id = #{id}
            </script>
            """)
    int update(InstructorScheduleEntity entity);

    @Update("UPDATE instructor_schedule SET schedule_status = #{scheduleStatus}, updated_at = NOW() WHERE id = #{scheduleId}")
    int updateStatus(@Param("scheduleId") Long scheduleId, @Param("scheduleStatus") Integer scheduleStatus);

    @Delete("DELETE FROM instructor_schedule WHERE id = #{id}")
    int deleteById(@Param("id") Long id);

    @Update("""
            UPDATE instructor_schedule
            SET schedule_status = 4, updated_at = NOW()
            WHERE vehicle_id = #{vehicleId}
              AND schedule_status IN (1, 2)
              AND schedule_date >= CURDATE()
            """)
    int freezeByVehicle(@Param("vehicleId") Long vehicleId);

    @Update("""
            UPDATE instructor_schedule
            SET schedule_status = CASE WHEN reserved_count >= max_student_count THEN 2 ELSE 1 END,
                updated_at = NOW()
            WHERE vehicle_id = #{vehicleId}
              AND schedule_status = 4
              AND schedule_date >= CURDATE()
            """)
    int unfreezeByVehicle(@Param("vehicleId") Long vehicleId);

    @Select("""
            <script>
            SELECT COUNT(1)
            FROM instructor_schedule
            WHERE instructor_id = #{instructorId}
              <if test='excludeId != null'>AND id != #{excludeId}</if>
              AND start_time &lt; #{endTime}
              AND end_time &gt; #{startTime}
            </script>
            """)
    long countTimeOverlap(
            @Param("instructorId") Long instructorId,
            @Param("excludeId") Long excludeId,
            @Param("startTime") java.time.LocalDateTime startTime,
            @Param("endTime") java.time.LocalDateTime endTime);

    @Select("""
            <script>
            SELECT
              s.id,
              s.instructor_id,
              u.real_name AS instructor_name,
              s.vehicle_id,
              v.plate_no,
              s.subject_type,
              s.schedule_date,
              s.start_time,
              s.end_time,
              s.max_student_count,
              s.reserved_count,
              s.schedule_status,
              s.auto_confirm
            FROM instructor_schedule s
            INNER JOIN instructor_profile ip ON s.instructor_id = ip.id
            INNER JOIN sys_user u ON ip.user_id = u.id
            INNER JOIN vehicle v ON s.vehicle_id = v.id
            WHERE s.instructor_id = #{instructorId}
              <if test='dateFrom != null'>AND s.schedule_date &gt;= #{dateFrom}</if>
              <if test='dateTo != null'>AND s.schedule_date &lt;= #{dateTo}</if>
              <if test='scheduleStatus != null'>AND s.schedule_status = #{scheduleStatus}</if>
            ORDER BY s.schedule_date DESC, s.start_time DESC
            LIMIT #{limit} OFFSET #{offset}
            </script>
            """)
    List<ScheduleViewRow> queryByInstructor(
            @Param("instructorId") Long instructorId,
            @Param("dateFrom") LocalDate dateFrom,
            @Param("dateTo") LocalDate dateTo,
            @Param("scheduleStatus") Integer scheduleStatus,
            @Param("offset") int offset,
            @Param("limit") int limit);

    @Select("""
            <script>
            SELECT COUNT(1)
            FROM instructor_schedule s
            WHERE s.instructor_id = #{instructorId}
              <if test='dateFrom != null'>AND s.schedule_date &gt;= #{dateFrom}</if>
              <if test='dateTo != null'>AND s.schedule_date &lt;= #{dateTo}</if>
              <if test='scheduleStatus != null'>AND s.schedule_status = #{scheduleStatus}</if>
            </script>
            """)
    long countByInstructor(
            @Param("instructorId") Long instructorId,
            @Param("dateFrom") LocalDate dateFrom,
            @Param("dateTo") LocalDate dateTo,
            @Param("scheduleStatus") Integer scheduleStatus);

    @Select("""
            <script>
            SELECT
              s.id,
              s.instructor_id,
              u.real_name AS instructor_name,
              s.vehicle_id,
              v.plate_no,
              s.subject_type,
              s.schedule_date,
              s.start_time,
              s.end_time,
              s.max_student_count,
              s.reserved_count,
              s.schedule_status,
              s.auto_confirm
            FROM instructor_schedule s
            INNER JOIN instructor_profile ip ON s.instructor_id = ip.id
            INNER JOIN sys_user u ON ip.user_id = u.id
            INNER JOIN vehicle v ON s.vehicle_id = v.id
            WHERE s.schedule_status = 1
              AND s.reserved_count &lt; s.max_student_count
              AND s.start_time &gt; NOW()
              AND s.schedule_date &gt;= #{dateFrom}
              AND s.schedule_date &lt;= #{dateTo}
              AND s.subject_type = #{subjectType}
              AND v.status = 1
              <if test='instructorId != null'>AND s.instructor_id = #{instructorId}</if>
            ORDER BY s.schedule_date ASC, s.start_time ASC
            LIMIT #{limit} OFFSET #{offset}
            </script>
            """)
    List<ScheduleViewRow> queryAvailable(
            @Param("subjectType") Integer subjectType,
            @Param("instructorId") Long instructorId,
            @Param("dateFrom") LocalDate dateFrom,
            @Param("dateTo") LocalDate dateTo,
            @Param("offset") int offset,
            @Param("limit") int limit);

    @Select("""
            <script>
            SELECT COUNT(1)
            FROM instructor_schedule s
            INNER JOIN vehicle v ON s.vehicle_id = v.id
            WHERE s.schedule_status = 1
              AND s.reserved_count &lt; s.max_student_count
              AND s.start_time &gt; NOW()
              AND s.schedule_date &gt;= #{dateFrom}
              AND s.schedule_date &lt;= #{dateTo}
              AND s.subject_type = #{subjectType}
              AND v.status = 1
              <if test='instructorId != null'>AND s.instructor_id = #{instructorId}</if>
            </script>
            """)
    long countAvailable(
            @Param("subjectType") Integer subjectType,
            @Param("instructorId") Long instructorId,
            @Param("dateFrom") LocalDate dateFrom,
            @Param("dateTo") LocalDate dateTo);
}
