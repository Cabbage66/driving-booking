package com.drivingbooking.driving_booking_backend.infra.persistence.mapper;

import com.drivingbooking.driving_booking_backend.infra.persistence.entity.SysNoticeEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.SysNoticeViewRow;
import java.util.List;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface SysNoticeMapper {

    @Insert("""
            INSERT INTO sys_notice(
              title, notice_type, content, target_role, publish_status, publish_time, publisher_id
            ) VALUES (
              #{title}, #{noticeType}, #{content}, #{targetRole}, #{publishStatus}, #{publishTime}, #{publisherId}
            )
            """)
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(SysNoticeEntity entity);

    @Update("""
            <script>
            UPDATE sys_notice
            <set>
              <if test='title != null and title != ""'>title = #{title},</if>
              <if test='noticeType != null'>notice_type = #{noticeType},</if>
              <if test='content != null'>content = #{content},</if>
              <if test='targetRole != null and targetRole != ""'>target_role = #{targetRole},</if>
              <if test='publishStatus != null'>publish_status = #{publishStatus},</if>
              <if test='publishTime != null'>publish_time = #{publishTime},</if>
              updated_at = NOW()
            </set>
            WHERE id = #{id}
            </script>
            """)
    int update(SysNoticeEntity entity);

    @Select("SELECT * FROM sys_notice WHERE id = #{id} LIMIT 1")
    SysNoticeEntity findById(@Param("id") Long id);

    @Select("""
            <script>
            SELECT
              n.id, n.title, n.notice_type, n.content, n.target_role, n.publish_status,
              n.publish_time, n.publisher_id, u.real_name AS publisher_name
            FROM sys_notice n
            INNER JOIN sys_user u ON n.publisher_id = u.id
            WHERE n.publish_status = 1
              AND (n.target_role = 'all' OR n.target_role = #{roleType})
              <if test='noticeType != null'>AND n.notice_type = #{noticeType}</if>
            ORDER BY n.publish_time DESC, n.id DESC
            LIMIT #{limit} OFFSET #{offset}
            </script>
            """)
    List<SysNoticeViewRow> queryPublishedPage(
            @Param("noticeType") Integer noticeType,
            @Param("roleType") String roleType,
            @Param("offset") int offset,
            @Param("limit") int limit);

    @Select("""
            <script>
            SELECT COUNT(1)
            FROM sys_notice n
            WHERE n.publish_status = 1
              AND (n.target_role = 'all' OR n.target_role = #{roleType})
              <if test='noticeType != null'>AND n.notice_type = #{noticeType}</if>
            </script>
            """)
    long countPublishedPage(@Param("noticeType") Integer noticeType, @Param("roleType") String roleType);

    @Select("""
            <script>
            SELECT
              n.id, n.title, n.notice_type, n.content, n.target_role, n.publish_status,
              n.publish_time, n.publisher_id, u.real_name AS publisher_name
            FROM sys_notice n
            INNER JOIN sys_user u ON n.publisher_id = u.id
            WHERE 1 = 1
              <if test='publishStatus != null'>AND n.publish_status = #{publishStatus}</if>
              <if test='targetRole != null and targetRole != ""'>AND n.target_role = #{targetRole}</if>
              <if test='keyword != null and keyword != ""'>
                AND n.title LIKE CONCAT('%', #{keyword}, '%')
              </if>
            ORDER BY n.id DESC
            LIMIT #{limit} OFFSET #{offset}
            </script>
            """)
    List<SysNoticeViewRow> queryAdminPage(
            @Param("publishStatus") Integer publishStatus,
            @Param("targetRole") String targetRole,
            @Param("keyword") String keyword,
            @Param("offset") int offset,
            @Param("limit") int limit);

    @Select("""
            <script>
            SELECT COUNT(1)
            FROM sys_notice n
            WHERE 1 = 1
              <if test='publishStatus != null'>AND n.publish_status = #{publishStatus}</if>
              <if test='targetRole != null and targetRole != ""'>AND n.target_role = #{targetRole}</if>
              <if test='keyword != null and keyword != ""'>
                AND n.title LIKE CONCAT('%', #{keyword}, '%')
              </if>
            </script>
            """)
    long countAdminPage(
            @Param("publishStatus") Integer publishStatus,
            @Param("targetRole") String targetRole,
            @Param("keyword") String keyword);

    @Select("""
            SELECT
              n.id, n.title, n.notice_type, n.content, n.target_role, n.publish_status,
              n.publish_time, n.publisher_id, u.real_name AS publisher_name
            FROM sys_notice n
            INNER JOIN sys_user u ON n.publisher_id = u.id
            WHERE n.id = #{id}
            LIMIT 1
            """)
    SysNoticeViewRow findViewById(@Param("id") Long id);
}
