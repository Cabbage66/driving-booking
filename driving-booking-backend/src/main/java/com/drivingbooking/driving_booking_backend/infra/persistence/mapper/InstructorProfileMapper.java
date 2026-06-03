package com.drivingbooking.driving_booking_backend.infra.persistence.mapper;

import com.drivingbooking.driving_booking_backend.infra.persistence.entity.InstructorProfileEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.InstructorUserRow;
import java.util.List;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface InstructorProfileMapper {

    @Insert("""
            INSERT INTO instructor_profile (
                user_id, instructor_no, id_card, license_type, teach_subject,
                hire_date, experience_years, intro, qualification_desc,
                average_rating, total_rating_count, status
            ) VALUES (
                #{userId}, #{instructorNo}, #{idCard}, #{licenseType}, #{teachSubject},
                #{hireDate}, #{experienceYears}, #{intro}, #{qualificationDesc},
                #{averageRating}, #{totalRatingCount}, #{status}
            )
            """)
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(InstructorProfileEntity entity);

    @Select("SELECT * FROM instructor_profile WHERE user_id = #{userId} LIMIT 1")
    InstructorProfileEntity findByUserId(@Param("userId") Long userId);

    @Select("SELECT * FROM instructor_profile WHERE id = #{id} LIMIT 1")
    InstructorProfileEntity findById(@Param("id") Long id);

    @Select("SELECT COUNT(1) FROM instructor_profile WHERE instructor_no = #{instructorNo}")
    int countByInstructorNo(@Param("instructorNo") String instructorNo);

    @Select("SELECT COUNT(1) FROM instructor_profile WHERE instructor_no = #{instructorNo} AND id != #{excludeId}")
    int countByInstructorNoExcludeId(@Param("instructorNo") String instructorNo, @Param("excludeId") Long excludeId);

    @Select("SELECT COUNT(1) FROM instructor_profile WHERE id_card = #{idCard}")
    int countByIdCard(@Param("idCard") String idCard);

    @Select("SELECT COUNT(1) FROM instructor_profile WHERE id_card = #{idCard} AND id != #{excludeId}")
    int countByIdCardExcludeId(@Param("idCard") String idCard, @Param("excludeId") Long excludeId);

    @Update("""
            <script>
            UPDATE instructor_profile
            <set>
                <if test='instructorNo != null and instructorNo != ""'>instructor_no = #{instructorNo},</if>
                <if test='idCard != null and idCard != ""'>id_card = #{idCard},</if>
                <if test='licenseType != null'>license_type = #{licenseType},</if>
                <if test='teachSubject != null and teachSubject != ""'>teach_subject = #{teachSubject},</if>
                <if test='hireDate != null'>hire_date = #{hireDate},</if>
                <if test='experienceYears != null'>experience_years = #{experienceYears},</if>
                <if test='intro != null'>intro = #{intro},</if>
                <if test='qualificationDesc != null'>qualification_desc = #{qualificationDesc},</if>
                <if test='status != null'>status = #{status},</if>
                updated_at = NOW()
            </set>
            WHERE id = #{id}
            </script>
            """)
    int update(InstructorProfileEntity entity);

    @Select("""
            <script>
            SELECT
                ip.id AS instructor_id,
                ip.user_id,
                ip.instructor_no,
                ip.id_card,
                ip.license_type,
                ip.teach_subject,
                ip.hire_date,
                ip.experience_years,
                ip.intro,
                ip.qualification_desc,
                ip.average_rating,
                ip.total_rating_count,
                ip.status AS instructor_status,
                su.id,
                su.username,
                su.role_type,
                su.real_name,
                su.phone,
                su.email,
                su.avatar_url,
                su.gender,
                su.status,
                su.last_login_time
            FROM instructor_profile ip
            INNER JOIN sys_user su ON ip.user_id = su.id
            WHERE su.deleted_flag = 0
              AND ip.status = 1
              <if test='subjectType != null'>AND FIND_IN_SET(#{subjectType}, ip.teach_subject)</if>
              <if test='keyword != null and keyword != ""'>
                AND (
                    su.real_name LIKE CONCAT('%', #{keyword}, '%')
                    OR su.phone LIKE CONCAT('%', #{keyword}, '%')
                    OR ip.instructor_no LIKE CONCAT('%', #{keyword}, '%')
                )
              </if>
            ORDER BY ip.id DESC
            LIMIT #{limit} OFFSET #{offset}
            </script>
            """)
    List<InstructorUserRow> queryPublicPage(
            @Param("subjectType") Integer subjectType,
            @Param("keyword") String keyword,
            @Param("offset") int offset,
            @Param("limit") int limit);

    @Select("""
            <script>
            SELECT COUNT(1)
            FROM instructor_profile ip
            INNER JOIN sys_user su ON ip.user_id = su.id
            WHERE su.deleted_flag = 0
              AND ip.status = 1
              <if test='subjectType != null'>AND FIND_IN_SET(#{subjectType}, ip.teach_subject)</if>
              <if test='keyword != null and keyword != ""'>
                AND (
                    su.real_name LIKE CONCAT('%', #{keyword}, '%')
                    OR su.phone LIKE CONCAT('%', #{keyword}, '%')
                    OR ip.instructor_no LIKE CONCAT('%', #{keyword}, '%')
                )
              </if>
            </script>
            """)
    long countPublicPage(@Param("subjectType") Integer subjectType, @Param("keyword") String keyword);

    @Select("""
            SELECT
                ip.id AS instructor_id,
                ip.user_id,
                ip.instructor_no,
                ip.id_card,
                ip.license_type,
                ip.teach_subject,
                ip.hire_date,
                ip.experience_years,
                ip.intro,
                ip.qualification_desc,
                ip.average_rating,
                ip.total_rating_count,
                ip.status AS instructor_status,
                su.id,
                su.username,
                su.role_type,
                su.real_name,
                su.phone,
                su.email,
                su.avatar_url,
                su.gender,
                su.status,
                su.last_login_time
            FROM instructor_profile ip
            INNER JOIN sys_user su ON ip.user_id = su.id
            WHERE ip.id = #{instructorId}
              AND su.deleted_flag = 0
            LIMIT 1
            """)
    InstructorUserRow findDetailById(@Param("instructorId") Long instructorId);

    @Update("""
            UPDATE instructor_profile
            SET average_rating = #{averageRating},
                total_rating_count = #{totalRatingCount},
                updated_at = NOW()
            WHERE id = #{instructorId}
            """)
    int updateRating(
            @Param("instructorId") Long instructorId,
            @Param("averageRating") java.math.BigDecimal averageRating,
            @Param("totalRatingCount") Integer totalRatingCount);
}
