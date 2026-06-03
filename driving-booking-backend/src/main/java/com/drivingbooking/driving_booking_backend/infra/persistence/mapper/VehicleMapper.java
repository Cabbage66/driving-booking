package com.drivingbooking.driving_booking_backend.infra.persistence.mapper;

import com.drivingbooking.driving_booking_backend.infra.persistence.entity.VehicleEntity;
import java.util.List;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface VehicleMapper {

    @Select("SELECT * FROM vehicle WHERE id = #{id} LIMIT 1")
    VehicleEntity findById(@Param("id") Long id);

    @Select("SELECT * FROM vehicle WHERE plate_no = #{plateNo} LIMIT 1")
    VehicleEntity findByPlateNo(@Param("plateNo") String plateNo);

    @Select("SELECT COUNT(1) FROM vehicle WHERE plate_no = #{plateNo}")
    int countByPlateNo(@Param("plateNo") String plateNo);

    @Select("SELECT COUNT(1) FROM vehicle WHERE plate_no = #{plateNo} AND id != #{excludeId}")
    int countByPlateNoExcludeId(@Param("plateNo") String plateNo, @Param("excludeId") Long excludeId);

    @Insert("""
            INSERT INTO vehicle(
              plate_no, vehicle_model, brand, subject_type, seat_count,
              purchase_date, status, current_mileage, remark
            ) VALUES (
              #{plateNo}, #{vehicleModel}, #{brand}, #{subjectType}, #{seatCount},
              #{purchaseDate}, #{status}, #{currentMileage}, #{remark}
            )
            """)
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(VehicleEntity entity);

    @Update("""
            <script>
            UPDATE vehicle
            <set>
              <if test='plateNo != null and plateNo != ""'>plate_no = #{plateNo},</if>
              <if test='vehicleModel != null and vehicleModel != ""'>vehicle_model = #{vehicleModel},</if>
              <if test='brand != null'>brand = #{brand},</if>
              <if test='subjectType != null'>subject_type = #{subjectType},</if>
              <if test='seatCount != null'>seat_count = #{seatCount},</if>
              <if test='purchaseDate != null'>purchase_date = #{purchaseDate},</if>
              <if test='currentMileage != null'>current_mileage = #{currentMileage},</if>
              <if test='remark != null'>remark = #{remark},</if>
              updated_at = NOW()
            </set>
            WHERE id = #{id}
            </script>
            """)
    int update(VehicleEntity entity);

    @Update("UPDATE vehicle SET status = #{status}, updated_at = NOW() WHERE id = #{id}")
    int updateStatus(@Param("id") Long id, @Param("status") Integer status);

    @Select("""
            <script>
            SELECT * FROM vehicle
            WHERE 1 = 1
              <if test='subjectType != null'>AND subject_type = #{subjectType}</if>
              <if test='status != null'>AND status = #{status}</if>
              <if test='keyword != null and keyword != ""'>
                AND (plate_no LIKE CONCAT('%', #{keyword}, '%')
                  OR vehicle_model LIKE CONCAT('%', #{keyword}, '%')
                  OR brand LIKE CONCAT('%', #{keyword}, '%'))
              </if>
            ORDER BY id DESC
            LIMIT #{limit} OFFSET #{offset}
            </script>
            """)
    List<VehicleEntity> queryPage(
            @Param("subjectType") Integer subjectType,
            @Param("status") Integer status,
            @Param("keyword") String keyword,
            @Param("offset") int offset,
            @Param("limit") int limit);

    @Select("""
            <script>
            SELECT COUNT(1) FROM vehicle
            WHERE 1 = 1
              <if test='subjectType != null'>AND subject_type = #{subjectType}</if>
              <if test='status != null'>AND status = #{status}</if>
              <if test='keyword != null and keyword != ""'>
                AND (plate_no LIKE CONCAT('%', #{keyword}, '%')
                  OR vehicle_model LIKE CONCAT('%', #{keyword}, '%')
                  OR brand LIKE CONCAT('%', #{keyword}, '%'))
              </if>
            </script>
            """)
    long countPage(
            @Param("subjectType") Integer subjectType,
            @Param("status") Integer status,
            @Param("keyword") String keyword);
}
