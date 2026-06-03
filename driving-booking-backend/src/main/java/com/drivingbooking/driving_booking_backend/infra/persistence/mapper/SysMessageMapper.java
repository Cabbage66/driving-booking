package com.drivingbooking.driving_booking_backend.infra.persistence.mapper;

import com.drivingbooking.driving_booking_backend.infra.persistence.entity.SysMessageEntity;
import java.time.LocalDateTime;
import java.util.List;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface SysMessageMapper {

    @Insert("""
            INSERT INTO sys_message(
              user_id, message_type, title, content, business_id, is_read, send_time, read_time
            ) VALUES (
              #{userId}, #{messageType}, #{title}, #{content}, #{businessId}, #{isRead}, #{sendTime}, #{readTime}
            )
            """)
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(SysMessageEntity entity);

    @Select("""
            <script>
            SELECT * FROM sys_message
            WHERE user_id = #{userId}
              <if test='messageType != null'>AND message_type = #{messageType}</if>
              <if test='isRead != null'>AND is_read = #{isRead}</if>
            ORDER BY id DESC
            LIMIT #{limit} OFFSET #{offset}
            </script>
            """)
    List<SysMessageEntity> queryPage(
            @Param("userId") Long userId,
            @Param("messageType") Integer messageType,
            @Param("isRead") Integer isRead,
            @Param("offset") int offset,
            @Param("limit") int limit);

    @Select("""
            <script>
            SELECT COUNT(1)
            FROM sys_message
            WHERE user_id = #{userId}
              <if test='messageType != null'>AND message_type = #{messageType}</if>
              <if test='isRead != null'>AND is_read = #{isRead}</if>
            </script>
            """)
    long countPage(
            @Param("userId") Long userId,
            @Param("messageType") Integer messageType,
            @Param("isRead") Integer isRead);

    @Select("SELECT COUNT(1) FROM sys_message WHERE user_id = #{userId} AND is_read = 0")
    int countUnread(@Param("userId") Long userId);

    @Update("""
            <script>
            UPDATE sys_message
            SET is_read = 1, read_time = #{readTime}
            WHERE user_id = #{userId}
              AND is_read = 0
              AND id IN
              <foreach item='id' collection='messageIds' open='(' separator=',' close=')'>
                #{id}
              </foreach>
            </script>
            """)
    int markRead(
            @Param("userId") Long userId,
            @Param("messageIds") List<Long> messageIds,
            @Param("readTime") LocalDateTime readTime);
}
