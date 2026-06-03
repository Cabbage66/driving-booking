-- ============================================================================
-- 驾校预约学习系统 - 一次性全量建库脚本
-- ============================================================================
-- 适用场景：
--   1) 新机器、新 MySQL 实例、本地开发环境需要快速重建完整数据库。
--   2) 不通过 Flyway 自动迁移，而是手动一次性执行本文件完成建库。
--
-- 重要说明：
--   1) 本文件由 db/migration/V1__init_schema.sql 至 V6__app_setting_and_exam_pass_score.sql
--      整合生成，覆盖当前后端代码所需的全部表结构、索引和基础种子数据。
--   2) 本文件会先 DROP DATABASE，再 CREATE DATABASE；执行前请确认没有需要保留的数据。
--   3) 使用本文件初始化数据库后，不要再对同一个库执行 db/migration/V*.sql，
--      也不要在该库上启用 Flyway 自动迁移，否则会出现重复建表/建索引冲突。
--   4) 默认数据库名：driving_booking。如需改名，请同步修改 CREATE DATABASE、USE
--      以及后端 DB_URL 中的数据库名。
--
-- 执行示例：
--   mysql -u root -p < driving-booking-backend/src/main/resources/static/init.sql
--
-- 初始管理员：
--   用户名：admin
--   密码：Admin@123
--   说明：SQL 中写入 BOOTSTRAP 占位密码；后端启动时会由 BootstrapAdminInitializer
--        自动刷新为配置中的管理员密码。请保持 app.bootstrap.admin.enabled=true。
-- ============================================================================

DROP DATABASE IF EXISTS driving_booking;
CREATE DATABASE driving_booking
    DEFAULT CHARACTER SET utf8mb4
    DEFAULT COLLATE utf8mb4_general_ci;

USE driving_booking;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================================
-- 1. 账号与基础档案
-- ============================================================================

-- 系统用户表：统一存放学员、教练、管理员登录账号。
CREATE TABLE sys_user (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    username VARCHAR(50) NOT NULL COMMENT '登录用户名',
    password_hash VARCHAR(255) NOT NULL COMMENT '密码加密值',
    role_type ENUM('student', 'instructor', 'admin') NOT NULL COMMENT '角色类型',
    phone VARCHAR(20) NOT NULL COMMENT '手机号',
    email VARCHAR(100) DEFAULT NULL COMMENT '邮箱',
    avatar_url VARCHAR(255) DEFAULT NULL COMMENT '头像地址',
    real_name VARCHAR(50) NOT NULL COMMENT '真实姓名',
    gender TINYINT DEFAULT 0 COMMENT '性别：0未知 1男 2女',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '账号状态：0禁用 1启用 2锁定',
    last_login_time DATETIME DEFAULT NULL COMMENT '最后登录时间',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    deleted_flag TINYINT NOT NULL DEFAULT 0 COMMENT '逻辑删除标记：0否 1是',
    UNIQUE KEY uk_sys_user_username (username),
    UNIQUE KEY uk_sys_user_phone (phone),
    UNIQUE KEY uk_sys_user_email (email),
    KEY idx_sys_user_role_type (role_type),
    KEY idx_sys_user_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统用户表';

-- 教练档案表：存放教练编号、教学科目、资质、评分等业务信息。
CREATE TABLE instructor_profile (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    instructor_no VARCHAR(50) NOT NULL COMMENT '教练编号',
    id_card VARCHAR(18) NOT NULL COMMENT '身份证号',
    license_type VARCHAR(50) DEFAULT NULL COMMENT '教练证类型/准教车型',
    teach_subject VARCHAR(20) NOT NULL COMMENT '教学科目，如2,3',
    hire_date DATE DEFAULT NULL COMMENT '入职日期',
    experience_years INT NOT NULL DEFAULT 0 COMMENT '教龄（年）',
    intro TEXT DEFAULT NULL COMMENT '教练简介',
    qualification_desc VARCHAR(255) DEFAULT NULL COMMENT '资质说明',
    average_rating DECIMAL(3,2) NOT NULL DEFAULT 0.00 COMMENT '平均评分',
    total_rating_count INT NOT NULL DEFAULT 0 COMMENT '总评价次数',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：0停用 1在职 2离职',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_instructor_profile_user_id (user_id),
    UNIQUE KEY uk_instructor_profile_instructor_no (instructor_no),
    UNIQUE KEY uk_instructor_profile_id_card (id_card),
    KEY idx_instructor_profile_status (status),
    KEY idx_instructor_profile_status_subject (status, teach_subject),
    CONSTRAINT fk_instructor_profile_user FOREIGN KEY (user_id) REFERENCES sys_user(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='教练档案表';

-- 学员档案表：存放报名审核、学习状态、当前科目、分配教练等业务信息。
CREATE TABLE student_profile (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    student_no VARCHAR(50) NOT NULL COMMENT '学员编号',
    id_card VARCHAR(18) NOT NULL COMMENT '身份证号',
    birthday DATE DEFAULT NULL COMMENT '出生日期',
    address VARCHAR(255) DEFAULT NULL COMMENT '联系地址',
    emergency_contact VARCHAR(50) DEFAULT NULL COMMENT '紧急联系人',
    emergency_phone VARCHAR(20) DEFAULT NULL COMMENT '紧急联系电话',
    enrollment_status TINYINT NOT NULL DEFAULT 0 COMMENT '报名状态：0待审核 1已通过 2已拒绝',
    learning_status TINYINT NOT NULL DEFAULT 1 COMMENT '学习状态：1学习中 2已毕业 3退学',
    current_subject TINYINT NOT NULL DEFAULT 1 COMMENT '当前科目：1科目一 2科目二 3科目三 4科目四',
    assigned_instructor_id BIGINT DEFAULT NULL COMMENT '分配教练ID',
    signup_date DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '报名时间',
    remark VARCHAR(500) DEFAULT NULL COMMENT '备注',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_student_profile_user_id (user_id),
    UNIQUE KEY uk_student_profile_student_no (student_no),
    UNIQUE KEY uk_student_profile_id_card (id_card),
    KEY idx_student_profile_status (enrollment_status, learning_status),
    KEY idx_student_profile_subject (current_subject),
    KEY idx_student_profile_instructor (assigned_instructor_id),
    KEY idx_student_profile_enrollment_subject (enrollment_status, current_subject),
    CONSTRAINT fk_student_profile_user FOREIGN KEY (user_id) REFERENCES sys_user(id),
    CONSTRAINT fk_student_profile_instructor FOREIGN KEY (assigned_instructor_id) REFERENCES instructor_profile(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学员档案表';

-- 学员培训进度表：汇总理论学习状态与科目二/三训练学时。
CREATE TABLE student_training_progress (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    student_id BIGINT NOT NULL COMMENT '学员ID',
    subject_one_status TINYINT NOT NULL DEFAULT 0 COMMENT '科目一状态：0未开始 1学习中 2已通过',
    subject_two_status TINYINT NOT NULL DEFAULT 0 COMMENT '科目二状态：0未开始 1训练中 2已通过',
    subject_three_status TINYINT NOT NULL DEFAULT 0 COMMENT '科目三状态：0未开始 1训练中 2已通过',
    subject_four_status TINYINT NOT NULL DEFAULT 0 COMMENT '科目四状态：0未开始 1学习中 2已通过',
    subject_two_hours DECIMAL(6,2) NOT NULL DEFAULT 0.00 COMMENT '科目二累计学时',
    subject_three_hours DECIMAL(6,2) NOT NULL DEFAULT 0.00 COMMENT '科目三累计学时',
    total_training_hours DECIMAL(6,2) NOT NULL DEFAULT 0.00 COMMENT '总练车学时',
    last_training_time DATETIME DEFAULT NULL COMMENT '最近练车时间',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_student_training_progress_student (student_id),
    CONSTRAINT fk_student_training_progress_student FOREIGN KEY (student_id) REFERENCES student_profile(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学员培训进度表';

-- 车辆信息表：维护训练车辆、状态、里程和所属训练科目。
CREATE TABLE vehicle (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    plate_no VARCHAR(20) NOT NULL COMMENT '车牌号',
    vehicle_model VARCHAR(100) NOT NULL COMMENT '车型号',
    brand VARCHAR(50) DEFAULT NULL COMMENT '品牌',
    subject_type TINYINT NOT NULL COMMENT '所属科目：2科目二 3科目三',
    seat_count INT NOT NULL DEFAULT 5 COMMENT '座位数',
    purchase_date DATE DEFAULT NULL COMMENT '购入日期',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '车辆状态：1正常 2维修中 3报废 4停用',
    current_mileage DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '当前里程',
    remark VARCHAR(500) DEFAULT NULL COMMENT '备注',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_vehicle_plate_no (plate_no),
    KEY idx_vehicle_subject_type (subject_type),
    KEY idx_vehicle_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='车辆信息表';

-- 教练车辆绑定表：记录教练与车辆的绑定关系及主车辆标记。
CREATE TABLE instructor_vehicle (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    instructor_id BIGINT NOT NULL COMMENT '教练ID',
    vehicle_id BIGINT NOT NULL COMMENT '车辆ID',
    bind_start_date DATETIME NOT NULL COMMENT '绑定开始时间',
    bind_end_date DATETIME DEFAULT NULL COMMENT '绑定结束时间',
    is_primary TINYINT NOT NULL DEFAULT 0 COMMENT '是否主车辆：0否 1是',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '绑定状态：0失效 1生效',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    KEY idx_instructor_vehicle_instructor (instructor_id),
    KEY idx_instructor_vehicle_vehicle (vehicle_id),
    KEY idx_instructor_vehicle_status (status),
    KEY idx_instructor_vehicle_primary_status (instructor_id, is_primary, status),
    CONSTRAINT fk_instructor_vehicle_instructor FOREIGN KEY (instructor_id) REFERENCES instructor_profile(id),
    CONSTRAINT fk_instructor_vehicle_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicle(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='教练与车辆绑定表';

-- 刷新令牌表：存放登录刷新令牌及吊销状态。
CREATE TABLE auth_refresh_token (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    refresh_token VARCHAR(255) NOT NULL COMMENT '刷新令牌',
    expires_at DATETIME NOT NULL COMMENT '过期时间',
    revoked TINYINT NOT NULL DEFAULT 0 COMMENT '是否吊销：0否 1是',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    UNIQUE KEY uk_auth_refresh_token (refresh_token),
    KEY idx_auth_refresh_token_user (user_id),
    KEY idx_auth_refresh_token_valid (user_id, revoked, expires_at),
    CONSTRAINT fk_auth_refresh_token_user FOREIGN KEY (user_id) REFERENCES sys_user(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='刷新令牌表';

-- ============================================================================
-- 2. 学习资料、题库、刷题与模拟考试
-- ============================================================================

-- 学习分类表：管理学习资料分类，也作为题目分类/章节来源。
CREATE TABLE learning_category (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    subject_type TINYINT NOT NULL COMMENT '科目类型',
    parent_id BIGINT DEFAULT NULL COMMENT '父分类ID',
    category_name VARCHAR(100) NOT NULL COMMENT '分类名称',
    sort_no INT NOT NULL DEFAULT 0 COMMENT '排序号',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：0停用 1启用',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    KEY idx_learning_category_subject (subject_type),
    KEY idx_learning_category_parent (parent_id),
    KEY idx_learning_category_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学习分类表';

-- 学习资料表：存放视频、图文资料及本地/网络资源地址。
CREATE TABLE learning_material (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    category_id BIGINT NOT NULL COMMENT '分类ID',
    title VARCHAR(200) NOT NULL COMMENT '标题',
    material_type TINYINT NOT NULL COMMENT '资料类型：1视频 2图文',
    cover_url VARCHAR(255) DEFAULT NULL COMMENT '封面URL',
    content_text LONGTEXT DEFAULT NULL COMMENT '图文内容',
    video_url VARCHAR(255) DEFAULT NULL COMMENT '视频URL',
    duration_seconds INT DEFAULT NULL COMMENT '视频时长（秒）',
    subject_type TINYINT NOT NULL COMMENT '科目',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：0下架 1上架',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    KEY idx_learning_material_category (category_id),
    KEY idx_learning_material_subject (subject_type),
    KEY idx_learning_material_status (status),
    KEY idx_learning_material_subject_status (subject_type, status),
    CONSTRAINT fk_learning_material_category FOREIGN KEY (category_id) REFERENCES learning_category(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学习资料表';

-- 学习记录表：记录学员对每份资料的学习进度与学习时长。
CREATE TABLE learning_record (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    student_id BIGINT NOT NULL COMMENT '学员ID',
    material_id BIGINT NOT NULL COMMENT '资料ID',
    study_status TINYINT NOT NULL DEFAULT 0 COMMENT '学习状态：0未开始 1学习中 2已完成',
    progress_percent INT NOT NULL DEFAULT 0 COMMENT '进度百分比',
    study_duration_seconds INT NOT NULL DEFAULT 0 COMMENT '学习时长（秒）',
    last_study_time DATETIME DEFAULT NULL COMMENT '最后学习时间',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_learning_record_student_material (student_id, material_id),
    KEY idx_learning_record_student (student_id),
    KEY idx_learning_record_material (material_id),
    KEY idx_learning_record_status (study_status),
    KEY idx_learning_record_student_status (student_id, study_status),
    CONSTRAINT fk_learning_record_student FOREIGN KEY (student_id) REFERENCES student_profile(id),
    CONSTRAINT fk_learning_record_material FOREIGN KEY (material_id) REFERENCES learning_material(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学习记录表';

-- 题库表：存放科目一/四题目，chapter_id 对应题目分类。
CREATE TABLE question_bank (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    question_type TINYINT NOT NULL COMMENT '题型：1单选 2判断 3多选',
    subject_type TINYINT NOT NULL COMMENT '科目',
    chapter_id BIGINT DEFAULT NULL COMMENT '章节ID',
    difficulty_level TINYINT NOT NULL DEFAULT 1 COMMENT '难度',
    content TEXT NOT NULL COMMENT '题干',
    option_a VARCHAR(500) DEFAULT NULL COMMENT '选项A',
    option_b VARCHAR(500) DEFAULT NULL COMMENT '选项B',
    option_c VARCHAR(500) DEFAULT NULL COMMENT '选项C',
    option_d VARCHAR(500) DEFAULT NULL COMMENT '选项D',
    correct_answer VARCHAR(20) NOT NULL COMMENT '正确答案',
    explanation TEXT DEFAULT NULL COMMENT '解析',
    image_url VARCHAR(255) DEFAULT NULL COMMENT '图片URL',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：0停用 1启用',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    KEY idx_question_bank_subject (subject_type),
    KEY idx_question_bank_chapter (chapter_id),
    KEY idx_question_bank_status (status),
    KEY idx_question_bank_type (question_type),
    KEY idx_question_bank_subject_status (subject_type, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='题库表';

-- 刷题记录表：记录学员每次练习答案、正误和耗时。
CREATE TABLE question_practice_record (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    student_id BIGINT NOT NULL COMMENT '学员ID',
    question_id BIGINT NOT NULL COMMENT '题目ID',
    practice_mode TINYINT NOT NULL COMMENT '练习模式',
    student_answer VARCHAR(20) NOT NULL COMMENT '学员答案',
    is_correct TINYINT NOT NULL COMMENT '是否正确：0否 1是',
    spend_seconds INT NOT NULL DEFAULT 0 COMMENT '耗时（秒）',
    answer_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '答题时间',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    KEY idx_qpr_student_time (student_id, answer_time),
    KEY idx_qpr_student_correct (student_id, is_correct),
    KEY idx_qpr_question (question_id),
    KEY idx_qpr_student_question (student_id, question_id),
    CONSTRAINT fk_qpr_student FOREIGN KEY (student_id) REFERENCES student_profile(id),
    CONSTRAINT fk_qpr_question FOREIGN KEY (question_id) REFERENCES question_bank(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='刷题记录表';

-- 模拟考试记录表：保存考试过程、得分、题目快照和作答明细 JSON。
CREATE TABLE mock_exam_record (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    student_id BIGINT NOT NULL COMMENT '学员ID',
    subject_type TINYINT NOT NULL COMMENT '科目',
    start_time DATETIME NOT NULL COMMENT '开始时间',
    submit_time DATETIME DEFAULT NULL COMMENT '交卷时间',
    duration_seconds INT NOT NULL DEFAULT 2700 COMMENT '考试时长（秒）',
    total_score INT NOT NULL DEFAULT 100 COMMENT '总分',
    obtained_score INT NOT NULL DEFAULT 0 COMMENT '得分',
    is_passed TINYINT NOT NULL DEFAULT 0 COMMENT '是否通过',
    exam_status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1进行中 2已交卷 3超时',
    question_count INT NOT NULL DEFAULT 100 COMMENT '题量',
    questions_json JSON NOT NULL COMMENT '题目快照',
    answers_json JSON DEFAULT NULL COMMENT '作答明细',
    wrong_questions_json JSON DEFAULT NULL COMMENT '错题明细',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    KEY idx_mock_exam_student (student_id),
    KEY idx_mock_exam_subject (subject_type),
    KEY idx_mock_exam_status (exam_status),
    KEY idx_mock_exam_start_time (start_time),
    CONSTRAINT fk_mock_exam_student FOREIGN KEY (student_id) REFERENCES student_profile(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='模拟考试记录表';

-- ============================================================================
-- 3. 排班、预约、训练、评价
-- ============================================================================

-- 教练排班表：配置教练可预约时段、车辆、人数和确认方式。
CREATE TABLE instructor_schedule (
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
    KEY idx_instructor_schedule_available (schedule_status, schedule_date, subject_type),
    CONSTRAINT fk_instructor_schedule_instructor FOREIGN KEY (instructor_id) REFERENCES instructor_profile(id),
    CONSTRAINT fk_instructor_schedule_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicle(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='教练排班表';

-- 练车预约表：记录学员对教练排班的预约单状态。
CREATE TABLE training_appointment (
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
    KEY idx_training_appointment_schedule_status (schedule_id, status),
    KEY idx_training_appointment_student_time (student_id, start_time, end_time),
    CONSTRAINT fk_training_appointment_student FOREIGN KEY (student_id) REFERENCES student_profile(id),
    CONSTRAINT fk_training_appointment_instructor FOREIGN KEY (instructor_id) REFERENCES instructor_profile(id),
    CONSTRAINT fk_training_appointment_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicle(id),
    CONSTRAINT fk_training_appointment_schedule FOREIGN KEY (schedule_id) REFERENCES instructor_schedule(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='练车预约表';

-- 练车记录表：记录已完成预约的实际训练过程、表现和新增学时。
CREATE TABLE training_session_record (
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
    KEY idx_training_session_instructor_time (instructor_id, start_time),
    CONSTRAINT fk_training_session_appointment FOREIGN KEY (appointment_id) REFERENCES training_appointment(id),
    CONSTRAINT fk_training_session_student FOREIGN KEY (student_id) REFERENCES student_profile(id),
    CONSTRAINT fk_training_session_instructor FOREIGN KEY (instructor_id) REFERENCES instructor_profile(id),
    CONSTRAINT fk_training_session_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicle(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='练车记录表';

-- 练车评价表：记录学员对预约训练的教练、车辆和服务评价。
CREATE TABLE training_evaluation (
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
    KEY idx_training_evaluation_instructor_time (instructor_id, created_at),
    CONSTRAINT fk_training_evaluation_appointment FOREIGN KEY (appointment_id) REFERENCES training_appointment(id),
    CONSTRAINT fk_training_evaluation_student FOREIGN KEY (student_id) REFERENCES student_profile(id),
    CONSTRAINT fk_training_evaluation_instructor FOREIGN KEY (instructor_id) REFERENCES instructor_profile(id),
    CONSTRAINT fk_training_evaluation_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicle(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='练车评价表';

-- 预约操作日志表：记录预约状态变化和操作人。
CREATE TABLE appointment_op_log (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    appointment_id BIGINT NOT NULL COMMENT '预约ID',
    operator_user_id BIGINT NOT NULL COMMENT '操作人用户ID',
    action_type VARCHAR(50) NOT NULL COMMENT '操作类型',
    before_status TINYINT DEFAULT NULL COMMENT '操作前状态',
    after_status TINYINT DEFAULT NULL COMMENT '操作后状态',
    note VARCHAR(500) DEFAULT NULL COMMENT '备注',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    KEY idx_appointment_op_log_appointment (appointment_id),
    KEY idx_appointment_op_log_operator (operator_user_id),
    CONSTRAINT fk_appointment_op_log_appointment FOREIGN KEY (appointment_id) REFERENCES training_appointment(id),
    CONSTRAINT fk_appointment_op_log_operator FOREIGN KEY (operator_user_id) REFERENCES sys_user(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='预约状态操作日志';

-- ============================================================================
-- 4. 车辆维修、公告消息、系统配置
-- ============================================================================

-- 车辆维修表：记录车辆故障、维修过程、费用和操作人。
CREATE TABLE vehicle_maintenance (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    vehicle_id BIGINT NOT NULL COMMENT '车辆ID',
    fault_desc TEXT NOT NULL COMMENT '故障描述',
    maintenance_status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1待维修 2维修中 3已完成',
    start_time DATETIME DEFAULT NULL COMMENT '开始时间',
    end_time DATETIME DEFAULT NULL COMMENT '结束时间',
    cost_amount DECIMAL(10,2) DEFAULT NULL COMMENT '费用',
    operator_id BIGINT NOT NULL COMMENT '操作人ID',
    remark VARCHAR(500) DEFAULT NULL COMMENT '备注',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    KEY idx_vehicle_maintenance_vehicle (vehicle_id),
    KEY idx_vehicle_maintenance_status (maintenance_status),
    KEY idx_vehicle_maintenance_time (start_time, end_time),
    CONSTRAINT fk_vehicle_maintenance_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicle(id),
    CONSTRAINT fk_vehicle_maintenance_operator FOREIGN KEY (operator_id) REFERENCES sys_user(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='车辆维修表';

-- 系统公告表：支持按角色发布公告。
CREATE TABLE sys_notice (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    title VARCHAR(200) NOT NULL COMMENT '标题',
    notice_type TINYINT NOT NULL COMMENT '公告类型',
    content LONGTEXT NOT NULL COMMENT '公告内容',
    target_role VARCHAR(20) NOT NULL DEFAULT 'all' COMMENT '目标角色',
    publish_status TINYINT NOT NULL DEFAULT 0 COMMENT '发布状态：0草稿 1已发布 2已撤回',
    publish_time DATETIME DEFAULT NULL COMMENT '发布时间',
    publisher_id BIGINT NOT NULL COMMENT '发布人ID',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    KEY idx_sys_notice_status (publish_status),
    KEY idx_sys_notice_type (notice_type),
    KEY idx_sys_notice_publish_time (publish_time),
    KEY idx_sys_notice_target_role (target_role),
    KEY idx_notice_status_time (publish_status, publish_time),
    CONSTRAINT fk_sys_notice_publisher FOREIGN KEY (publisher_id) REFERENCES sys_user(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统公告表';

-- 系统消息表：存放用户站内消息与未读状态。
CREATE TABLE sys_message (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    user_id BIGINT NOT NULL COMMENT '接收人ID',
    message_type TINYINT NOT NULL COMMENT '消息类型',
    title VARCHAR(200) NOT NULL COMMENT '标题',
    content TEXT NOT NULL COMMENT '内容',
    business_id BIGINT DEFAULT NULL COMMENT '业务ID',
    is_read TINYINT NOT NULL DEFAULT 0 COMMENT '是否已读',
    send_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发送时间',
    read_time DATETIME DEFAULT NULL COMMENT '阅读时间',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    KEY idx_sys_message_user_read (user_id, is_read),
    KEY idx_sys_message_user_time (user_id, send_time),
    KEY idx_sys_message_type (message_type),
    KEY idx_message_unread (user_id, is_read, send_time),
    CONSTRAINT fk_sys_message_user FOREIGN KEY (user_id) REFERENCES sys_user(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统消息表';

-- 系统配置表：存放可调整业务参数，例如模拟考试通过分数。
CREATE TABLE app_setting (
    config_key VARCHAR(100) NOT NULL COMMENT '配置键',
    config_value VARCHAR(500) NOT NULL COMMENT '配置值',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (config_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统配置表';

-- ============================================================================
-- 5. 基础种子数据
-- ============================================================================

-- 初始管理员账号。密码会在后端启动时由 BootstrapAdminInitializer 刷新为 Admin@123。
INSERT INTO sys_user (
    username,
    password_hash,
    role_type,
    phone,
    email,
    real_name,
    gender,
    status,
    deleted_flag
) VALUES (
    'admin',
    'BOOTSTRAP',
    'admin',
    '13800000000',
    'admin@driving-booking.local',
    '系统管理员',
    0,
    1,
    0
);

-- 模拟考试通过分数，后端读取 key：practice.exam_pass_score。
INSERT INTO app_setting (config_key, config_value)
VALUES ('practice.exam_pass_score', '90');

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================================
-- 初始化完成
-- ============================================================================
