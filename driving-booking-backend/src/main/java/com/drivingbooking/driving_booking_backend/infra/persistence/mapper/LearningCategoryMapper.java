package com.drivingbooking.driving_booking_backend.infra.persistence.mapper;

import com.drivingbooking.driving_booking_backend.infra.persistence.entity.LearningCategoryEntity;
import java.util.List;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface LearningCategoryMapper {

    @Insert("""
            INSERT INTO learning_category(subject_type, parent_id, category_name, sort_no, status)
            VALUES(#{subjectType}, #{parentId}, #{categoryName}, #{sortNo}, #{status})
            """)
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(LearningCategoryEntity entity);

    @Update("""
            <script>
            UPDATE learning_category
            <set>
              <if test='categoryName != null and categoryName != ""'>category_name = #{categoryName},</if>
              <if test='sortNo != null'>sort_no = #{sortNo},</if>
              <if test='status != null'>status = #{status},</if>
              updated_at = NOW()
            </set>
            WHERE id = #{id}
            </script>
            """)
    int update(LearningCategoryEntity entity);

    @Select("SELECT * FROM learning_category WHERE id = #{id} LIMIT 1")
    LearningCategoryEntity findById(@Param("id") Long id);

    @Select("""
            SELECT *
            FROM learning_category
            WHERE subject_type = #{subjectType}
            ORDER BY sort_no ASC, id ASC
            """)
    List<LearningCategoryEntity> findBySubject(@Param("subjectType") Integer subjectType);
}
