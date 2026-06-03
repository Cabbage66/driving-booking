package com.drivingbooking.driving_booking_backend.infra.persistence.mapper;

import com.drivingbooking.driving_booking_backend.infra.persistence.entity.AppSettingEntity;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface AppSettingMapper {

    @Select("SELECT * FROM app_setting WHERE config_key = #{configKey} LIMIT 1")
    AppSettingEntity findByKey(@Param("configKey") String configKey);

    @Insert("""
            INSERT INTO app_setting(config_key, config_value)
            VALUES(#{configKey}, #{configValue})
            """)
    int insert(AppSettingEntity entity);

    @Update("""
            UPDATE app_setting
            SET config_value = #{configValue}, updated_at = NOW()
            WHERE config_key = #{configKey}
            """)
    int updateValue(@Param("configKey") String configKey, @Param("configValue") String configValue);
}
