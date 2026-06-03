package com.drivingbooking.driving_booking_backend.infra.persistence.mapper;

import com.drivingbooking.driving_booking_backend.infra.persistence.entity.AuthRefreshTokenEntity;
import java.time.LocalDateTime;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface AuthRefreshTokenMapper {

    @Insert("""
            INSERT INTO auth_refresh_token (user_id, refresh_token, expires_at, revoked)
            VALUES (#{userId}, #{refreshToken}, #{expiresAt}, #{revoked})
            """)
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(AuthRefreshTokenEntity entity);

    @Select("SELECT * FROM auth_refresh_token WHERE refresh_token = #{refreshToken} LIMIT 1")
    AuthRefreshTokenEntity findByToken(@Param("refreshToken") String refreshToken);

    @Update("UPDATE auth_refresh_token SET revoked = 1 WHERE refresh_token = #{refreshToken}")
    int revokeByToken(@Param("refreshToken") String refreshToken);

    @Update("UPDATE auth_refresh_token SET revoked = 1 WHERE user_id = #{userId} AND revoked = 0 AND expires_at > #{now}")
    int revokeAllValidByUser(@Param("userId") Long userId, @Param("now") LocalDateTime now);
}
