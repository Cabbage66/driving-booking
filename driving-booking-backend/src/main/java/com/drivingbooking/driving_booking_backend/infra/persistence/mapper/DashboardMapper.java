package com.drivingbooking.driving_booking_backend.infra.persistence.mapper;

import com.drivingbooking.driving_booking_backend.infra.persistence.entity.DashboardInstructorHeatRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.DashboardOverviewRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.DashboardPassRateRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.DashboardTrendPointRow;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.DashboardVehicleUsageRow;
import java.time.LocalDateTime;
import java.util.List;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface DashboardMapper {

    @Select("""
            SELECT
              (SELECT COUNT(1) FROM student_profile sp WHERE sp.signup_date >= #{dateFrom} AND sp.signup_date <= #{dateTo}) AS new_student_count,
              (SELECT COUNT(1) FROM student_profile sp WHERE sp.learning_status = 1) AS active_student_count,
              (SELECT COUNT(1) FROM training_appointment ta WHERE ta.appointment_date = CURDATE()) AS today_appointments,
              (SELECT COUNT(1) FROM training_appointment ta WHERE ta.status = 3 AND ta.start_time >= #{dateFrom} AND ta.start_time <= #{dateTo}) AS completed_appointments,
              (SELECT CASE WHEN COUNT(1)=0 THEN 0 ELSE ROUND(SUM(is_passed)*100.0/COUNT(1),2) END
                 FROM mock_exam_record me WHERE me.submit_time >= #{dateFrom} AND me.submit_time <= #{dateTo}) AS pass_rate
            """)
    DashboardOverviewRow overview(@Param("dateFrom") LocalDateTime dateFrom, @Param("dateTo") LocalDateTime dateTo);

    @Select("""
            SELECT DATE(sp.signup_date) AS date, COUNT(1) AS value
            FROM student_profile sp
            WHERE sp.signup_date >= #{dateFrom} AND sp.signup_date <= #{dateTo}
            GROUP BY DATE(sp.signup_date)
            ORDER BY DATE(sp.signup_date) ASC
            """)
    List<DashboardTrendPointRow> enrollmentTrendByDay(
            @Param("dateFrom") LocalDateTime dateFrom,
            @Param("dateTo") LocalDateTime dateTo);

    @Select("""
            SELECT DATE_FORMAT(sp.signup_date, '%x-W%v') AS date, COUNT(1) AS value
            FROM student_profile sp
            WHERE sp.signup_date >= #{dateFrom} AND sp.signup_date <= #{dateTo}
            GROUP BY DATE_FORMAT(sp.signup_date, '%x-W%v')
            ORDER BY DATE_FORMAT(sp.signup_date, '%x-W%v') ASC
            """)
    List<DashboardTrendPointRow> enrollmentTrendByWeek(
            @Param("dateFrom") LocalDateTime dateFrom,
            @Param("dateTo") LocalDateTime dateTo);

    @Select("""
            SELECT
              me.subject_type,
              SUM(CASE WHEN me.is_passed = 1 THEN 1 ELSE 0 END) AS pass_count,
              COUNT(1) AS total_count,
              CASE WHEN COUNT(1) = 0 THEN 0 ELSE ROUND(SUM(CASE WHEN me.is_passed = 1 THEN 1 ELSE 0 END) * 100.0 / COUNT(1), 2) END AS pass_rate
            FROM mock_exam_record me
            WHERE me.submit_time >= #{dateFrom} AND me.submit_time <= #{dateTo}
            GROUP BY me.subject_type
            ORDER BY me.subject_type ASC
            """)
    List<DashboardPassRateRow> passRates(@Param("dateFrom") LocalDateTime dateFrom, @Param("dateTo") LocalDateTime dateTo);

    @Select("""
            SELECT
              ta.instructor_id,
              su.real_name AS instructor_name,
              COUNT(1) AS appointment_count,
              SUM(CASE WHEN ta.status = 3 THEN 1 ELSE 0 END) AS completion_count,
              COALESCE(ip.average_rating, 0) AS average_rating
            FROM training_appointment ta
            INNER JOIN instructor_profile ip ON ta.instructor_id = ip.id
            INNER JOIN sys_user su ON ip.user_id = su.id
            WHERE ta.start_time >= #{dateFrom} AND ta.start_time <= #{dateTo}
            GROUP BY ta.instructor_id, su.real_name, ip.average_rating
            ORDER BY appointment_count DESC, completion_count DESC
            LIMIT #{topN}
            """)
    List<DashboardInstructorHeatRow> instructorHeat(
            @Param("dateFrom") LocalDateTime dateFrom,
            @Param("dateTo") LocalDateTime dateTo,
            @Param("topN") int topN);

    @Select("""
            SELECT
              ts.vehicle_id,
              v.plate_no,
              ROUND(SUM(ts.duration_minutes) / 60.0, 2) AS total_hours,
              GROUP_CONCAT(DISTINCT DATE_FORMAT(ts.start_time, '%H:00') ORDER BY DATE_FORMAT(ts.start_time, '%H:00') SEPARATOR ',') AS peak_slots
            FROM training_session_record ts
            INNER JOIN vehicle v ON ts.vehicle_id = v.id
            WHERE ts.start_time >= #{dateFrom} AND ts.start_time <= #{dateTo}
            GROUP BY ts.vehicle_id, v.plate_no
            ORDER BY total_hours DESC
            """)
    List<DashboardVehicleUsageRow> vehicleUsage(
            @Param("dateFrom") LocalDateTime dateFrom,
            @Param("dateTo") LocalDateTime dateTo);
}
