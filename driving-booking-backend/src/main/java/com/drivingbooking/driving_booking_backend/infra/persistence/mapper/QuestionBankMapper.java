package com.drivingbooking.driving_booking_backend.infra.persistence.mapper;

import com.drivingbooking.driving_booking_backend.infra.persistence.entity.QuestionBankEntity;
import java.util.List;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface QuestionBankMapper {

    @Insert("""
            INSERT INTO question_bank(
              question_type, subject_type, chapter_id, difficulty_level, content,
              option_a, option_b, option_c, option_d, correct_answer, explanation, image_url, status
            ) VALUES (
              #{questionType}, #{subjectType}, #{chapterId}, #{difficultyLevel}, #{content},
              #{optionA}, #{optionB}, #{optionC}, #{optionD}, #{correctAnswer}, #{explanation}, #{imageUrl}, #{status}
            )
            """)
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(QuestionBankEntity entity);

    @Update("""
            <script>
            UPDATE question_bank
            <set>
              <if test='questionType != null'>question_type = #{questionType},</if>
              <if test='subjectType != null'>subject_type = #{subjectType},</if>
              <if test='chapterId != null'>chapter_id = #{chapterId},</if>
              <if test='difficultyLevel != null'>difficulty_level = #{difficultyLevel},</if>
              <if test='content != null'>content = #{content},</if>
              <if test='optionA != null'>option_a = #{optionA},</if>
              <if test='optionB != null'>option_b = #{optionB},</if>
              <if test='optionC != null'>option_c = #{optionC},</if>
              <if test='optionD != null'>option_d = #{optionD},</if>
              <if test='correctAnswer != null'>correct_answer = #{correctAnswer},</if>
              <if test='explanation != null'>explanation = #{explanation},</if>
              <if test='imageUrl != null'>image_url = #{imageUrl},</if>
              <if test='status != null'>status = #{status},</if>
              updated_at = NOW()
            </set>
            WHERE id = #{id}
            </script>
            """)
    int update(QuestionBankEntity entity);

    @Update("UPDATE question_bank SET status = #{status}, updated_at = NOW() WHERE id = #{id}")
    int updateStatus(@Param("id") Long id, @Param("status") Integer status);

    @Select("SELECT * FROM question_bank WHERE id = #{id} LIMIT 1")
    QuestionBankEntity findById(@Param("id") Long id);

    @Select("""
            <script>
            SELECT * FROM question_bank
            WHERE 1 = 1
              <if test='subjectType != null'>AND subject_type = #{subjectType}</if>
              <if test='chapterId != null'>AND chapter_id = #{chapterId}</if>
              <if test='questionType != null'>AND question_type = #{questionType}</if>
              <if test='status != null'>AND status = #{status}</if>
              <if test='keyword != null and keyword != ""'>
                AND content LIKE CONCAT('%', #{keyword}, '%')
              </if>
            ORDER BY id DESC
            LIMIT #{limit} OFFSET #{offset}
            </script>
            """)
    List<QuestionBankEntity> queryAdminPage(
            @Param("subjectType") Integer subjectType,
            @Param("chapterId") Long chapterId,
            @Param("questionType") Integer questionType,
            @Param("status") Integer status,
            @Param("keyword") String keyword,
            @Param("offset") int offset,
            @Param("limit") int limit);

    @Select("""
            <script>
            SELECT COUNT(1) FROM question_bank
            WHERE 1 = 1
              <if test='subjectType != null'>AND subject_type = #{subjectType}</if>
              <if test='chapterId != null'>AND chapter_id = #{chapterId}</if>
              <if test='questionType != null'>AND question_type = #{questionType}</if>
              <if test='status != null'>AND status = #{status}</if>
              <if test='keyword != null and keyword != ""'>
                AND content LIKE CONCAT('%', #{keyword}, '%')
              </if>
            </script>
            """)
    long countAdminPage(
            @Param("subjectType") Integer subjectType,
            @Param("chapterId") Long chapterId,
            @Param("questionType") Integer questionType,
            @Param("status") Integer status,
            @Param("keyword") String keyword);

    @Select("""
            <script>
            SELECT * FROM question_bank
            WHERE status = 1
              AND subject_type = #{subjectType}
              <if test='chapterId != null'>AND chapter_id = #{chapterId}</if>
              <if test='lastQuestionId != null'>AND id &gt; #{lastQuestionId}</if>
            ORDER BY id ASC
            LIMIT #{limit}
            </script>
            """)
    List<QuestionBankEntity> queryPracticeQuestions(
            @Param("subjectType") Integer subjectType,
            @Param("chapterId") Long chapterId,
            @Param("lastQuestionId") Long lastQuestionId,
            @Param("limit") int limit);

    @Select("""
            <script>
            SELECT * FROM question_bank
            WHERE status = 1
              AND subject_type = #{subjectType}
              <if test='chapterId != null'>AND chapter_id = #{chapterId}</if>
            ORDER BY RAND()
            LIMIT #{limit}
            </script>
            """)
    List<QuestionBankEntity> queryRandomQuestions(
            @Param("subjectType") Integer subjectType,
            @Param("chapterId") Long chapterId,
            @Param("limit") int limit);

    @Select("""
            <script>
            SELECT q.*
            FROM question_bank q
            INNER JOIN (
              SELECT t.question_id, MAX(t.answer_time) AS latest_time
              FROM question_practice_record t
              WHERE t.student_id = #{studentId}
              GROUP BY t.question_id
            ) x ON x.question_id = q.id
            INNER JOIN question_practice_record r
              ON r.question_id = x.question_id AND r.answer_time = x.latest_time AND r.student_id = #{studentId}
            WHERE r.is_correct = 0
              AND q.status = 1
              AND q.subject_type = #{subjectType}
              <if test='chapterId != null'>AND q.chapter_id = #{chapterId}</if>
            ORDER BY r.answer_time DESC
            LIMIT #{limit} OFFSET #{offset}
            </script>
            """)
    List<QuestionBankEntity> queryWrongQuestions(
            @Param("studentId") Long studentId,
            @Param("subjectType") Integer subjectType,
            @Param("chapterId") Long chapterId,
            @Param("offset") int offset,
            @Param("limit") int limit);

    @Select("""
            <script>
            SELECT COUNT(1)
            FROM (
              SELECT q.id
              FROM question_bank q
              INNER JOIN (
                SELECT t.question_id, MAX(t.answer_time) AS latest_time
                FROM question_practice_record t
                WHERE t.student_id = #{studentId}
                GROUP BY t.question_id
              ) x ON x.question_id = q.id
              INNER JOIN question_practice_record r
                ON r.question_id = x.question_id AND r.answer_time = x.latest_time AND r.student_id = #{studentId}
              WHERE r.is_correct = 0
                AND q.status = 1
                AND q.subject_type = #{subjectType}
                <if test='chapterId != null'>AND q.chapter_id = #{chapterId}</if>
            ) t
            </script>
            """)
    long countWrongQuestions(
            @Param("studentId") Long studentId,
            @Param("subjectType") Integer subjectType,
            @Param("chapterId") Long chapterId);
}
