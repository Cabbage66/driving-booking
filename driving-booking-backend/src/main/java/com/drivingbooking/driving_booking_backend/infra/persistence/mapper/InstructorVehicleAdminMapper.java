package com.drivingbooking.driving_booking_backend.infra.persistence.mapper;

import com.drivingbooking.driving_booking_backend.infra.persistence.entity.InstructorVehicleBindingViewRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.InstructorVehicleEntity;
import java.util.List;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface InstructorVehicleAdminMapper {

    @Insert("""
            INSERT INTO instructor_vehicle(
              instructor_id, vehicle_id, bind_start_date, bind_end_date, is_primary, status
            ) VALUES (
              #{instructorId}, #{vehicleId}, #{bindStartDate}, #{bindEndDate}, #{isPrimary}, #{status}
            )
            """)
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(InstructorVehicleEntity entity);

    @Select("SELECT * FROM instructor_vehicle WHERE id = #{id} LIMIT 1")
    InstructorVehicleEntity findById(@Param("id") Long id);

    @Update("""
            UPDATE instructor_vehicle
            SET status = #{status},
                bind_end_date = #{bindEndDate}
            WHERE id = #{id}
            """)
    int updateStatus(
            @Param("id") Long id,
            @Param("status") Integer status,
            @Param("bindEndDate") java.time.LocalDateTime bindEndDate);

    @Update("""
            UPDATE instructor_vehicle
            SET is_primary = 0
            WHERE instructor_id = #{instructorId}
              AND id != #{excludeId}
              AND status = 1
            """)
    int clearPrimaryByInstructor(@Param("instructorId") Long instructorId, @Param("excludeId") Long excludeId);

    @Select("""
            <script>
            SELECT
              iv.id,
              iv.instructor_id,
              iv.vehicle_id,
              iv.bind_start_date,
              iv.bind_end_date,
              iv.is_primary,
              iv.status,
              su.real_name AS instructor_name,
              v.plate_no
            FROM instructor_vehicle iv
            INNER JOIN instructor_profile ip ON iv.instructor_id = ip.id
            INNER JOIN sys_user su ON ip.user_id = su.id
            INNER JOIN vehicle v ON iv.vehicle_id = v.id
            WHERE 1 = 1
              <if test='instructorId != null'>AND iv.instructor_id = #{instructorId}</if>
              <if test='vehicleId != null'>AND iv.vehicle_id = #{vehicleId}</if>
              <if test='status != null'>AND iv.status = #{status}</if>
            ORDER BY iv.id DESC
            LIMIT #{limit} OFFSET #{offset}
            </script>
            """)
    List<InstructorVehicleBindingViewRow> queryPage(
            @Param("instructorId") Long instructorId,
            @Param("vehicleId") Long vehicleId,
            @Param("status") Integer status,
            @Param("offset") int offset,
            @Param("limit") int limit);

    @Select("""
            <script>
            SELECT COUNT(1)
            FROM instructor_vehicle iv
            WHERE 1 = 1
              <if test='instructorId != null'>AND iv.instructor_id = #{instructorId}</if>
              <if test='vehicleId != null'>AND iv.vehicle_id = #{vehicleId}</if>
              <if test='status != null'>AND iv.status = #{status}</if>
            </script>
            """)
    long countPage(
            @Param("instructorId") Long instructorId,
            @Param("vehicleId") Long vehicleId,
            @Param("status") Integer status);
}
