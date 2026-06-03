-- Flyway V4
-- 作用：落地 Phase 5/6 的排班、预约、训练记录、评价与预约操作日志等业务表。
-- 与 static/init.sql 的关系：
-- 1) 这是在 V1~V3 后继续追加的结构增量脚本。
-- 2) 对应 init.sql 中排班/预约/训练/评价相关表，并额外补充 appointment_op_log 操作日志表。

CREATE TABLE IF NOT EXISTS instructor_schedule (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    instructor_id BIGINT NOT NULL COMMENT '教练ID',
    vehicle_id BIGINT NOT NULL COMMENT '车辆ID',
    subject_type TINYINT NOT NULL COMMENT '科目类型：2科目二 3科目三',
    schedule_date DATE NOT NULL COMMENT '排班日期',
    start_time DATETIME NOT NULL COMMENT '开始时间',
    end_time DATETIME NOT NULL COMMENT '结束时间',
    max_student_count INT NOT NULL DEFAULT 1 COMMENT '最大预约人数',
    reserved_count INT NOT NULL DEFAULT 0 COMMENT '已预约人数',
    schedule_status TINYINT NOT NULL DEFAULT 1 COMMENT '排班状态：1可预约 2已满 3已关闭 4冻结',
    auto_confirm TINYINT NOT NULL DEFAULT 1 COMMENT '是否自动确认：0否 1是',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    KEY idx_instructor_schedule_instructor (instructor_id),
    KEY idx_instructor_schedule_vehicle (vehicle_id),
    KEY idx_instructor_schedule_date (schedule_date),
    KEY idx_instructor_schedule_status (schedule_status),
    CONSTRAINT fk_instructor_schedule_instructor FOREIGN KEY (instructor_id) REFERENCES instructor_profile(id),
    CONSTRAINT fk_instructor_schedule_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicle(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='教练排班表';

CREATE TABLE IF NOT EXISTS training_appointment (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    appointment_no VARCHAR(50) NOT NULL COMMENT '预约单号',
    student_id BIGINT NOT NULL COMMENT '学员ID',
    instructor_id BIGINT NOT NULL COMMENT '教练ID',
    vehicle_id BIGINT NOT NULL COMMENT '车辆ID',
    schedule_id BIGINT NOT NULL COMMENT '排班ID',
    subject_type TINYINT NOT NULL COMMENT '科目类型：2科目二 3科目三',
    appointment_date DATE NOT NULL COMMENT '预约日期',
    start_time DATETIME NOT NULL COMMENT '预约开始时间',
    end_time DATETIME NOT NULL COMMENT '预约结束时间',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '预约状态：1待确认 2已预约 3已完成 4已取消 5已拒绝 6已失约',
    confirm_type TINYINT NOT NULL DEFAULT 1 COMMENT '确认方式：1自动确认 2手动确认',
    confirm_time DATETIME DEFAULT NULL COMMENT '确认时间',
    cancel_time DATETIME DEFAULT NULL COMMENT '取消时间',
    cancel_by TINYINT DEFAULT NULL COMMENT '取消方：1学员 2教练 3管理员',
    cancel_reason VARCHAR(500) DEFAULT NULL COMMENT '取消原因',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_training_appointment_no (appointment_no),
    KEY idx_training_appointment_student (student_id),
    KEY idx_training_appointment_instructor (instructor_id),
    KEY idx_training_appointment_vehicle (vehicle_id),
    KEY idx_training_appointment_schedule (schedule_id),
    KEY idx_training_appointment_status (status),
    KEY idx_training_appointment_date (appointment_date),
    CONSTRAINT fk_training_appointment_student FOREIGN KEY (student_id) REFERENCES student_profile(id),
    CONSTRAINT fk_training_appointment_instructor FOREIGN KEY (instructor_id) REFERENCES instructor_profile(id),
    CONSTRAINT fk_training_appointment_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicle(id),
    CONSTRAINT fk_training_appointment_schedule FOREIGN KEY (schedule_id) REFERENCES instructor_schedule(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='练车预约表';

CREATE TABLE IF NOT EXISTS training_session_record (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    appointment_id BIGINT NOT NULL COMMENT '预约ID',
    student_id BIGINT NOT NULL COMMENT '学员ID',
    instructor_id BIGINT NOT NULL COMMENT '教练ID',
    vehicle_id BIGINT NOT NULL COMMENT '车辆ID',
    subject_type TINYINT NOT NULL COMMENT '科目类型：2科目二 3科目三',
    start_time DATETIME NOT NULL COMMENT '实际开始时间',
    end_time DATETIME NOT NULL COMMENT '实际结束时间',
    duration_minutes INT NOT NULL DEFAULT 0 COMMENT '训练时长（分钟）',
    performance_comment TEXT DEFAULT NULL COMMENT '学员表现记录',
    deduction_items TEXT DEFAULT NULL COMMENT '扣分项记录',
    mastery_level TINYINT NOT NULL DEFAULT 1 COMMENT '掌握程度：1较差 2一般 3良好 4熟练',
    added_hours DECIMAL(5,2) NOT NULL DEFAULT 0.00 COMMENT '新增学时',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_training_session_appointment (appointment_id),
    KEY idx_training_session_student (student_id),
    KEY idx_training_session_instructor (instructor_id),
    KEY idx_training_session_vehicle (vehicle_id),
    KEY idx_training_session_subject (subject_type),
    CONSTRAINT fk_training_session_appointment FOREIGN KEY (appointment_id) REFERENCES training_appointment(id),
    CONSTRAINT fk_training_session_student FOREIGN KEY (student_id) REFERENCES student_profile(id),
    CONSTRAINT fk_training_session_instructor FOREIGN KEY (instructor_id) REFERENCES instructor_profile(id),
    CONSTRAINT fk_training_session_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicle(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='练车记录表';

CREATE TABLE IF NOT EXISTS training_evaluation (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    appointment_id BIGINT NOT NULL COMMENT '预约ID',
    student_id BIGINT NOT NULL COMMENT '学员ID',
    instructor_id BIGINT NOT NULL COMMENT '教练ID',
    vehicle_id BIGINT NOT NULL COMMENT '车辆ID',
    teaching_rating INT NOT NULL COMMENT '教学态度评分（1-5）',
    vehicle_rating INT NOT NULL COMMENT '车辆状况评分（1-5）',
    service_rating INT NOT NULL COMMENT '综合评分（1-5）',
    content TEXT DEFAULT NULL COMMENT '文字评价内容',
    is_anonymous TINYINT NOT NULL DEFAULT 0 COMMENT '是否匿名：0否 1是',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    UNIQUE KEY uk_training_evaluation_appointment (appointment_id),
    KEY idx_training_evaluation_student (student_id),
    KEY idx_training_evaluation_instructor (instructor_id),
    KEY idx_training_evaluation_vehicle (vehicle_id),
    CONSTRAINT fk_training_evaluation_appointment FOREIGN KEY (appointment_id) REFERENCES training_appointment(id),
    CONSTRAINT fk_training_evaluation_student FOREIGN KEY (student_id) REFERENCES student_profile(id),
    CONSTRAINT fk_training_evaluation_instructor FOREIGN KEY (instructor_id) REFERENCES instructor_profile(id),
    CONSTRAINT fk_training_evaluation_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicle(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='练车评价表';

CREATE TABLE IF NOT EXISTS appointment_op_log (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    appointment_id BIGINT NOT NULL,
    operator_user_id BIGINT NOT NULL,
    action_type VARCHAR(50) NOT NULL,
    before_status TINYINT DEFAULT NULL,
    after_status TINYINT DEFAULT NULL,
    note VARCHAR(500) DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY idx_appointment_op_log_appointment (appointment_id),
    KEY idx_appointment_op_log_operator (operator_user_id),
    CONSTRAINT fk_appointment_op_log_appointment FOREIGN KEY (appointment_id) REFERENCES training_appointment(id),
    CONSTRAINT fk_appointment_op_log_operator FOREIGN KEY (operator_user_id) REFERENCES sys_user(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='预约状态操作日志';

CREATE INDEX idx_instructor_schedule_available ON instructor_schedule (schedule_status, schedule_date, subject_type);
CREATE INDEX idx_training_appointment_schedule_status ON training_appointment (schedule_id, status);
CREATE INDEX idx_training_appointment_student_time ON training_appointment (student_id, start_time, end_time);
CREATE INDEX idx_training_session_instructor_time ON training_session_record (instructor_id, start_time);
CREATE INDEX idx_training_evaluation_instructor_time ON training_evaluation (instructor_id, created_at);
