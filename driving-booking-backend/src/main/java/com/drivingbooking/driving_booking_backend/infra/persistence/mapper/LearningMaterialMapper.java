package com.drivingbooking.driving_booking_backend.infra.persistence.mapper;

import com.drivingbooking.driving_booking_backend.infra.persistence.entity.LearningMaterialEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.LearningMaterialWithRecordRow;
import java.util.List;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;
import org.apache.ibatis.annotations.Delete;

@Mapper
public interface LearningMaterialMapper {

    @Insert("""
            INSERT INTO learning_material(
              category_id, title, material_type, cover_url, content_text,
              video_url, duration_seconds, subject_type, status
            ) VALUES (
              #{categoryId}, #{title}, #{materialType}, #{coverUrl}, #{contentText},
              #{videoUrl}, #{durationSeconds}, #{subjectType}, #{status}
            )
            """)
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(LearningMaterialEntity entity);

    @Update("""
            <script>
            UPDATE learning_material
            <set>
              <if test='categoryId != null'>category_id = #{categoryId},</if>
              <if test='title != null and title != ""'>title = #{title},</if>
              <if test='materialType != null'>material_type = #{materialType},</if>
              <if test='coverUrl != null'>cover_url = #{coverUrl},</if>
              <if test='contentText != null'>content_text = #{contentText},</if>
              <if test='videoUrl != null'>video_url = #{videoUrl},</if>
              <if test='durationSeconds != null'>duration_seconds = #{durationSeconds},</if>
              <if test='subjectType != null'>subject_type = #{subjectType},</if>
              <if test='status != null'>status = #{status},</if>
              updated_at = NOW()
            </set>
            WHERE id = #{id}
            </script>
            """)
    int update(LearningMaterialEntity entity);

    @Delete("DELETE FROM learning_material WHERE id = #{id}")
    int deleteById(@Param("id") Long id);

    @Select("SELECT * FROM learning_material WHERE id = #{id} LIMIT 1")
    LearningMaterialEntity findById(@Param("id") Long id);

    @Select("""
            <script>
            SELECT * FROM learning_material
            WHERE subject_type = #{subjectType}
              AND status = 1
              <if test='categoryId != null'>AND category_id = #{categoryId}</if>
              <if test='materialType != null'>AND material_type = #{materialType}</if>
              <if test='keyword != null and keyword != ""'>
                AND title LIKE CONCAT('%', #{keyword}, '%')
              </if>
            ORDER BY id DESC
            LIMIT #{limit} OFFSET #{offset}
            </script>
            """)
    List<LearningMaterialEntity> queryPage(
            @Param("subjectType") Integer subjectType,
            @Param("categoryId") Long categoryId,
            @Param("materialType") Integer materialType,
            @Param("keyword") String keyword,
            @Param("offset") int offset,
            @Param("limit") int limit);

    @Select("""
            <script>
            SELECT COUNT(1) FROM learning_material
            WHERE subject_type = #{subjectType}
              AND status = 1
              <if test='categoryId != null'>AND category_id = #{categoryId}</if>
              <if test='materialType != null'>AND material_type = #{materialType}</if>
              <if test='keyword != null and keyword != ""'>
                AND title LIKE CONCAT('%', #{keyword}, '%')
              </if>
            </script>
            """)
    long countPage(
            @Param("subjectType") Integer subjectType,
            @Param("categoryId") Long categoryId,
            @Param("materialType") Integer materialType,
            @Param("keyword") String keyword);

    @Select("""
            <script>
            SELECT * FROM learning_material
            WHERE subject_type = #{subjectType}
              <if test='categoryId != null'>AND category_id = #{categoryId}</if>
              <if test='materialType != null'>AND material_type = #{materialType}</if>
              <if test='status != null'>AND status = #{status}</if>
              <if test='keyword != null and keyword != ""'>
                AND title LIKE CONCAT('%', #{keyword}, '%')
              </if>
            ORDER BY id DESC
            LIMIT #{limit} OFFSET #{offset}
            </script>
            """)
    List<LearningMaterialEntity> queryAdminPage(
            @Param("subjectType") Integer subjectType,
            @Param("categoryId") Long categoryId,
            @Param("materialType") Integer materialType,
            @Param("status") Integer status,
            @Param("keyword") String keyword,
            @Param("offset") int offset,
            @Param("limit") int limit);

    @Select("""
            <script>
            SELECT COUNT(1) FROM learning_material
            WHERE subject_type = #{subjectType}
              <if test='categoryId != null'>AND category_id = #{categoryId}</if>
              <if test='materialType != null'>AND material_type = #{materialType}</if>
              <if test='status != null'>AND status = #{status}</if>
              <if test='keyword != null and keyword != ""'>
                AND title LIKE CONCAT('%', #{keyword}, '%')
              </if>
            </script>
            """)
    long countAdminPage(
            @Param("subjectType") Integer subjectType,
            @Param("categoryId") Long categoryId,
            @Param("materialType") Integer materialType,
            @Param("status") Integer status,
            @Param("keyword") String keyword);

    @Select("""
            SELECT * FROM learning_material
            WHERE subject_type = #{subjectType}
              AND status = 1
            """)
    List<LearningMaterialEntity> findPublishedBySubject(@Param("subjectType") Integer subjectType);

    @Select("""
            SELECT
              m.id,
              m.category_id,
              m.title,
              m.material_type,
              m.cover_url,
              m.content_text,
              m.video_url,
              m.duration_seconds,
              m.subject_type,
              m.status,
              r.id AS record_id,
              r.study_status,
              r.progress_percent,
              r.study_duration_seconds,
              r.last_study_time
            FROM learning_material m
            LEFT JOIN learning_record r ON r.material_id = m.id AND r.student_id = #{studentId}
            WHERE m.id = #{materialId}
            LIMIT 1
            """)
    LearningMaterialWithRecordRow findDetailWithRecord(
            @Param("materialId") Long materialId,
            @Param("studentId") Long studentId);
}
