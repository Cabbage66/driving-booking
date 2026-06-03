package com.drivingbooking.driving_booking_backend.infra.persistence.mapper;

import com.drivingbooking.driving_booking_backend.infra.persistence.entity.VehicleMaintenanceEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.VehicleMaintenanceViewRow;
import java.time.LocalDateTime;
import java.util.List;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface VehicleMaintenanceMapper {

    @Insert("""
            INSERT INTO vehicle_maintenance(
              vehicle_id, fault_desc, maintenance_status, start_time, end_time, cost_amount, operator_id, remark
            ) VALUES (
              #{vehicleId}, #{faultDesc}, #{maintenanceStatus}, #{startTime}, #{endTime}, #{costAmount}, #{operatorId}, #{remark}
            )
            """)
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(VehicleMaintenanceEntity entity);

    @Select("SELECT * FROM vehicle_maintenance WHERE id = #{id} LIMIT 1")
    VehicleMaintenanceEntity findById(@Param("id") Long id);

    @Update("""
            UPDATE vehicle_maintenance
            SET maintenance_status = #{maintenanceStatus},
                start_time = #{startTime},
                end_time = #{endTime},
                cost_amount = #{costAmount},
                remark = #{remark},
                updated_at = NOW()
            WHERE id = #{id}
            """)
    int updateStatusAndDetail(VehicleMaintenanceEntity entity);

    @Select("""
            <script>
            SELECT
              vm.id,
              vm.vehicle_id,
              v.plate_no,
              vm.fault_desc,
              vm.maintenance_status,
              vm.start_time,
              vm.end_time,
              vm.cost_amount,
              vm.operator_id,
              su.real_name AS operator_name,
              vm.remark
            FROM vehicle_maintenance vm
            INNER JOIN vehicle v ON vm.vehicle_id = v.id
            INNER JOIN sys_user su ON vm.operator_id = su.id
            WHERE 1 = 1
              <if test='vehicleId != null'>AND vm.vehicle_id = #{vehicleId}</if>
              <if test='maintenanceStatus != null'>AND vm.maintenance_status = #{maintenanceStatus}</if>
              <if test='dateFrom != null'>AND vm.created_at &gt;= #{dateFrom}</if>
              <if test='dateTo != null'>AND vm.created_at &lt;= #{dateTo}</if>
            ORDER BY vm.id DESC
            LIMIT #{limit} OFFSET #{offset}
            </script>
            """)
    List<VehicleMaintenanceViewRow> queryPage(
            @Param("vehicleId") Long vehicleId,
            @Param("maintenanceStatus") Integer maintenanceStatus,
            @Param("dateFrom") LocalDateTime dateFrom,
            @Param("dateTo") LocalDateTime dateTo,
            @Param("offset") int offset,
            @Param("limit") int limit);

    @Select("""
            <script>
            SELECT COUNT(1)
            FROM vehicle_maintenance vm
            WHERE 1 = 1
              <if test='vehicleId != null'>AND vm.vehicle_id = #{vehicleId}</if>
              <if test='maintenanceStatus != null'>AND vm.maintenance_status = #{maintenanceStatus}</if>
              <if test='dateFrom != null'>AND vm.created_at &gt;= #{dateFrom}</if>
              <if test='dateTo != null'>AND vm.created_at &lt;= #{dateTo}</if>
            </script>
            """)
    long countPage(
            @Param("vehicleId") Long vehicleId,
            @Param("maintenanceStatus") Integer maintenanceStatus,
            @Param("dateFrom") LocalDateTime dateFrom,
            @Param("dateTo") LocalDateTime dateTo);
}
