package com.drivingbooking.driving_booking_backend.infra.persistence.mapper;

import com.drivingbooking.driving_booking_backend.infra.persistence.entity.AppointmentOpLogEntity;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;

@Mapper
public interface AppointmentOpLogMapper {

    @Insert("""
            INSERT INTO appointment_op_log (
              appointment_id, operator_user_id, action_type, before_status, after_status, note
            ) VALUES (
              #{appointmentId}, #{operatorUserId}, #{actionType}, #{beforeStatus}, #{afterStatus}, #{note}
            )
            """)
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(AppointmentOpLogEntity entity);
}
