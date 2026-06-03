package com.drivingbooking.driving_booking_backend.infra.persistence.mapper;

import com.drivingbooking.driving_booking_backend.infra.persistence.entity.StudentTrainingProgressEntity;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface StudentTrainingProgressMapper {

    @Insert("""
            INSERT INTO student_training_progress (
                student_id, subject_one_status, subject_two_status, subject_three_status, subject_four_status,
                subject_two_hours, subject_three_hours, total_training_hours, last_training_time
            ) VALUES (
                #{studentId}, #{subjectOneStatus}, #{subjectTwoStatus}, #{subjectThreeStatus}, #{subjectFourStatus},
                #{subjectTwoHours}, #{subjectThreeHours}, #{totalTrainingHours}, #{lastTrainingTime}
            )
            """)
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(StudentTrainingProgressEntity entity);

    @Select("SELECT * FROM student_training_progress WHERE student_id = #{studentId} LIMIT 1")
    StudentTrainingProgressEntity findByStudentId(@Param("studentId") Long studentId);

    @Update("""
            UPDATE student_training_progress
            SET subject_two_status = #{subjectTwoStatus},
                subject_three_status = #{subjectThreeStatus},
                subject_two_hours = #{subjectTwoHours},
                subject_three_hours = #{subjectThreeHours},
                total_training_hours = #{totalTrainingHours},
                last_training_time = #{lastTrainingTime},
                updated_at = NOW()
            WHERE student_id = #{studentId}
            """)
    int updateAfterTraining(
            @Param("studentId") Long studentId,
            @Param("subjectTwoStatus") Integer subjectTwoStatus,
            @Param("subjectThreeStatus") Integer subjectThreeStatus,
            @Param("subjectTwoHours") BigDecimal subjectTwoHours,
            @Param("subjectThreeHours") BigDecimal subjectThreeHours,
            @Param("totalTrainingHours") BigDecimal totalTrainingHours,
            @Param("lastTrainingTime") LocalDateTime lastTrainingTime);
}
