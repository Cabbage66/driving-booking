package com.drivingbooking.driving_booking_backend.infra.persistence.mapper;

import com.drivingbooking.driving_booking_backend.infra.persistence.entity.SysUserEntity;
import java.time.LocalDateTime;
import java.util.List;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface SysUserMapper {

    @Insert("""
            INSERT INTO sys_user (
                username, password_hash, role_type, phone, email, avatar_url, real_name, gender, status, deleted_flag
            ) VALUES (
                #{username}, #{passwordHash}, #{roleType}, #{phone}, #{email}, #{avatarUrl}, #{realName}, #{gender}, #{status}, #{deletedFlag}
            )
            """)
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(SysUserEntity entity);

    @Select("SELECT * FROM sys_user WHERE username = #{username} AND deleted_flag = 0 LIMIT 1")
    SysUserEntity findByUsername(@Param("username") String username);

    @Select("SELECT * FROM sys_user WHERE id = #{id} AND deleted_flag = 0 LIMIT 1")
    SysUserEntity findById(@Param("id") Long id);

    @Select("SELECT COUNT(1) FROM sys_user WHERE username = #{username} AND deleted_flag = 0")
    int countByUsername(@Param("username") String username);

    @Select("SELECT COUNT(1) FROM sys_user WHERE phone = #{phone} AND deleted_flag = 0")
    int countByPhone(@Param("phone") String phone);

    @Select("SELECT COUNT(1) FROM sys_user WHERE email = #{email} AND deleted_flag = 0")
    int countByEmail(@Param("email") String email);

    @Select("SELECT COUNT(1) FROM sys_user WHERE phone = #{phone} AND deleted_flag = 0 AND id != #{excludeId}")
    int countByPhoneExcludeId(@Param("phone") String phone, @Param("excludeId") Long excludeId);

    @Select("SELECT COUNT(1) FROM sys_user WHERE email = #{email} AND deleted_flag = 0 AND id != #{excludeId}")
    int countByEmailExcludeId(@Param("email") String email, @Param("excludeId") Long excludeId);

    @Update("UPDATE sys_user SET last_login_time = #{lastLoginTime}, updated_at = NOW() WHERE id = #{userId}")
    int updateLastLoginTime(@Param("userId") Long userId, @Param("lastLoginTime") LocalDateTime lastLoginTime);

    @Update("""
            <script>
            UPDATE sys_user
            <set>
                <if test='realName != null and realName != ""'>real_name = #{realName},</if>
                <if test='phone != null and phone != ""'>phone = #{phone},</if>
                <if test='email != null'>email = #{email},</if>
                <if test='avatarUrl != null'>avatar_url = #{avatarUrl},</if>
                <if test='gender != null'>gender = #{gender},</if>
                updated_at = NOW()
            </set>
            WHERE id = #{id}
            </script>
            """)
    int updateProfile(SysUserEntity entity);

    @Update("UPDATE sys_user SET password_hash = #{passwordHash}, updated_at = NOW() WHERE id = #{userId}")
    int updatePassword(@Param("userId") Long userId, @Param("passwordHash") String passwordHash);

    @Update("UPDATE sys_user SET password_hash = #{passwordHash}, updated_at = NOW() WHERE username = #{username}")
    int updatePasswordByUsername(@Param("username") String username, @Param("passwordHash") String passwordHash);

    @Update("UPDATE sys_user SET status = #{status}, updated_at = NOW() WHERE id = #{userId}")
    int updateStatus(@Param("userId") Long userId, @Param("status") Integer status);

    @Select("""
            <script>
            SELECT *
            FROM sys_user
            WHERE deleted_flag = 0
              <if test='roleType != null and roleType != ""'>AND role_type = #{roleType}</if>
              <if test='status != null'>AND status = #{status}</if>
              <if test='keyword != null and keyword != ""'>
                AND (
                    username LIKE CONCAT('%', #{keyword}, '%')
                    OR real_name LIKE CONCAT('%', #{keyword}, '%')
                    OR phone LIKE CONCAT('%', #{keyword}, '%')
                )
              </if>
            ORDER BY id DESC
            LIMIT #{limit} OFFSET #{offset}
            </script>
            """)
    List<SysUserEntity> queryPage(
            @Param("roleType") String roleType,
            @Param("status") Integer status,
            @Param("keyword") String keyword,
            @Param("offset") int offset,
            @Param("limit") int limit);

    @Select("""
            <script>
            SELECT COUNT(1)
            FROM sys_user
            WHERE deleted_flag = 0
              <if test='roleType != null and roleType != ""'>AND role_type = #{roleType}</if>
              <if test='status != null'>AND status = #{status}</if>
              <if test='keyword != null and keyword != ""'>
                AND (
                    username LIKE CONCAT('%', #{keyword}, '%')
                    OR real_name LIKE CONCAT('%', #{keyword}, '%')
                    OR phone LIKE CONCAT('%', #{keyword}, '%')
                )
              </if>
            </script>
            """)
    long countPage(
            @Param("roleType") String roleType,
            @Param("status") Integer status,
            @Param("keyword") String keyword);

    @Select("""
            <script>
            SELECT id
            FROM sys_user
            WHERE deleted_flag = 0
              AND status = 1
              <if test='roleType != null and roleType != ""'>AND role_type = #{roleType}</if>
            </script>
            """)
    List<Long> findActiveUserIdsByRole(@Param("roleType") String roleType);
}
