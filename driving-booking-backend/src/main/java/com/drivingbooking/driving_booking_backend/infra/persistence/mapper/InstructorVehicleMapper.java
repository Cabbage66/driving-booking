package com.drivingbooking.driving_booking_backend.infra.persistence.mapper;

import com.drivingbooking.driving_booking_backend.infra.persistence.entity.InstructorVehicleRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.InstructorVehicleEntity;
import java.util.List;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface InstructorVehicleMapper {

    @Select("""
            SELECT
                iv.instructor_id,
                iv.vehicle_id,
                v.plate_no,
                v.vehicle_model,
                v.brand,
                v.subject_type,
                v.seat_count,
                v.purchase_date,
                v.status,
                v.current_mileage,
                v.remark,
                iv.is_primary
            FROM instructor_vehicle iv
            INNER JOIN vehicle v ON iv.vehicle_id = v.id
            WHERE iv.instructor_id = #{instructorId}
              AND iv.status = 1
            ORDER BY iv.is_primary DESC, iv.id DESC
            """)
    List<InstructorVehicleRow> findActiveVehiclesByInstructor(@Param("instructorId") Long instructorId);

    @Select("""
            SELECT
                iv.instructor_id,
                iv.vehicle_id,
                v.plate_no,
                v.vehicle_model,
                v.brand,
                v.subject_type,
                v.seat_count,
                v.purchase_date,
                v.status,
                v.current_mileage,
                v.remark,
                iv.is_primary
            FROM instructor_vehicle iv
            INNER JOIN vehicle v ON iv.vehicle_id = v.id
            WHERE iv.instructor_id = #{instructorId}
              AND iv.status = 1
              AND iv.is_primary = 1
            ORDER BY iv.id DESC
            LIMIT 1
            """)
    InstructorVehicleRow findPrimaryVehicle(@Param("instructorId") Long instructorId);

    @Select("""
            SELECT *
            FROM instructor_vehicle
            WHERE instructor_id = #{instructorId}
              AND vehicle_id = #{vehicleId}
              AND status = 1
            LIMIT 1
            """)
    InstructorVehicleEntity findActiveBinding(
            @Param("instructorId") Long instructorId,
            @Param("vehicleId") Long vehicleId);
}
