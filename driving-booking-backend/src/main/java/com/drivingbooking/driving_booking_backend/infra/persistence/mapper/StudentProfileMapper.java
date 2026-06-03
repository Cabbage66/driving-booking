package com.drivingbooking.driving_booking_backend.infra.persistence.mapper;

import com.drivingbooking.driving_booking_backend.infra.persistence.entity.StudentProfileEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.StudentUserRow;
import java.util.List;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface StudentProfileMapper {

    @Insert("""
            INSERT INTO student_profile (
                user_id, student_no, id_card, birthday, address, emergency_contact,
                emergency_phone, enrollment_status, learning_status, current_subject,
                assigned_instructor_id, remark
            ) VALUES (
                #{userId}, #{studentNo}, #{idCard}, #{birthday}, #{address}, #{emergencyContact},
                #{emergencyPhone}, #{enrollmentStatus}, #{learningStatus}, #{currentSubject},
                #{assignedInstructorId}, #{remark}
            )
            """)
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(StudentProfileEntity entity);

    @Select("SELECT * FROM student_profile WHERE user_id = #{userId} LIMIT 1")
    StudentProfileEntity findByUserId(@Param("userId") Long userId);

    @Select("SELECT * FROM student_profile WHERE id = #{id} LIMIT 1")
    StudentProfileEntity findById(@Param("id") Long id);

    @Select("SELECT COUNT(1) FROM student_profile WHERE id_card = #{idCard}")
    int countByIdCard(@Param("idCard") String idCard);

    @Update("UPDATE student_profile SET enrollment_status = #{enrollmentStatus}, remark = #{remark}, updated_at = NOW() WHERE id = #{studentId}")
    int audit(@Param("studentId") Long studentId, @Param("enrollmentStatus") Integer enrollmentStatus, @Param("remark") String remark);

    @Update("UPDATE student_profile SET assigned_instructor_id = #{instructorId}, remark = #{remark}, updated_at = NOW() WHERE id = #{studentId}")
    int assignInstructor(@Param("studentId") Long studentId, @Param("instructorId") Long instructorId, @Param("remark") String remark);

    @Select("""
            <script>
            SELECT
                sp.id AS student_id,
                sp.user_id,
                sp.student_no,
                sp.id_card,
                sp.birthday,
                sp.address,
                sp.emergency_contact,
                sp.emergency_phone,
                sp.enrollment_status,
                sp.learning_status,
                sp.current_subject,
                sp.assigned_instructor_id,
                sp.remark,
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
            FROM student_profile sp
            INNER JOIN sys_user su ON sp.user_id = su.id
            WHERE su.deleted_flag = 0
              <if test='enrollmentStatus != null'>AND sp.enrollment_status = #{enrollmentStatus}</if>
              <if test='learningStatus != null'>AND sp.learning_status = #{learningStatus}</if>
              <if test='currentSubject != null'>AND sp.current_subject = #{currentSubject}</if>
              <if test='instructorId != null'>AND sp.assigned_instructor_id = #{instructorId}</if>
              <if test='keyword != null and keyword != ""'>
                AND (
                    su.real_name LIKE CONCAT('%', #{keyword}, '%')
                    OR su.phone LIKE CONCAT('%', #{keyword}, '%')
                    OR sp.student_no LIKE CONCAT('%', #{keyword}, '%')
                )
              </if>
            ORDER BY sp.id DESC
            LIMIT #{limit} OFFSET #{offset}
            </script>
            """)
    List<StudentUserRow> queryAdminPage(
            @Param("enrollmentStatus") Integer enrollmentStatus,
            @Param("learningStatus") Integer learningStatus,
            @Param("currentSubject") Integer currentSubject,
            @Param("instructorId") Long instructorId,
            @Param("keyword") String keyword,
            @Param("offset") int offset,
            @Param("limit") int limit);

    @Select("""
            <script>
            SELECT COUNT(1)
            FROM student_profile sp
            INNER JOIN sys_user su ON sp.user_id = su.id
            WHERE su.deleted_flag = 0
              <if test='enrollmentStatus != null'>AND sp.enrollment_status = #{enrollmentStatus}</if>
              <if test='learningStatus != null'>AND sp.learning_status = #{learningStatus}</if>
              <if test='currentSubject != null'>AND sp.current_subject = #{currentSubject}</if>
              <if test='instructorId != null'>AND sp.assigned_instructor_id = #{instructorId}</if>
              <if test='keyword != null and keyword != ""'>
                AND (
                    su.real_name LIKE CONCAT('%', #{keyword}, '%')
                    OR su.phone LIKE CONCAT('%', #{keyword}, '%')
                    OR sp.student_no LIKE CONCAT('%', #{keyword}, '%')
                )
              </if>
            </script>
            """)
    long countAdminPage(
            @Param("enrollmentStatus") Integer enrollmentStatus,
            @Param("learningStatus") Integer learningStatus,
            @Param("currentSubject") Integer currentSubject,
            @Param("instructorId") Long instructorId,
            @Param("keyword") String keyword);

    @Select("""
            <script>
            SELECT
                sp.id AS student_id,
                sp.user_id,
                sp.student_no,
                sp.id_card,
                sp.birthday,
                sp.address,
                sp.emergency_contact,
                sp.emergency_phone,
                sp.enrollment_status,
                sp.learning_status,
                sp.current_subject,
                sp.assigned_instructor_id,
                sp.remark,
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
            FROM student_profile sp
            INNER JOIN sys_user su ON sp.user_id = su.id
            WHERE su.deleted_flag = 0
              AND sp.assigned_instructor_id = #{instructorId}
              <if test='learningStatus != null'>AND sp.learning_status = #{learningStatus}</if>
              <if test='keyword != null and keyword != ""'>
                AND (
                    su.real_name LIKE CONCAT('%', #{keyword}, '%')
                    OR su.phone LIKE CONCAT('%', #{keyword}, '%')
                    OR sp.student_no LIKE CONCAT('%', #{keyword}, '%')
                )
              </if>
            ORDER BY sp.id DESC
            LIMIT #{limit} OFFSET #{offset}
            </script>
            """)
    List<StudentUserRow> queryByInstructor(
            @Param("instructorId") Long instructorId,
            @Param("learningStatus") Integer learningStatus,
            @Param("keyword") String keyword,
            @Param("offset") int offset,
            @Param("limit") int limit);

    @Select("""
            <script>
            SELECT COUNT(1)
            FROM student_profile sp
            INNER JOIN sys_user su ON sp.user_id = su.id
            WHERE su.deleted_flag = 0
              AND sp.assigned_instructor_id = #{instructorId}
              <if test='learningStatus != null'>AND sp.learning_status = #{learningStatus}</if>
              <if test='keyword != null and keyword != ""'>
                AND (
                    su.real_name LIKE CONCAT('%', #{keyword}, '%')
                    OR su.phone LIKE CONCAT('%', #{keyword}, '%')
                    OR sp.student_no LIKE CONCAT('%', #{keyword}, '%')
                )
              </if>
            </script>
            """)
    long countByInstructor(
            @Param("instructorId") Long instructorId,
            @Param("learningStatus") Integer learningStatus,
            @Param("keyword") String keyword);

    @Select("""
            SELECT
                sp.id AS student_id,
                sp.user_id,
                sp.student_no,
                sp.id_card,
                sp.birthday,
                sp.address,
                sp.emergency_contact,
                sp.emergency_phone,
                sp.enrollment_status,
                sp.learning_status,
                sp.current_subject,
                sp.assigned_instructor_id,
                sp.remark,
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
            FROM student_profile sp
            INNER JOIN sys_user su ON sp.user_id = su.id
            WHERE sp.id = #{studentId}
              AND su.deleted_flag = 0
            LIMIT 1
            """)
    StudentUserRow findAdminRowByStudentId(@Param("studentId") Long studentId);
}
