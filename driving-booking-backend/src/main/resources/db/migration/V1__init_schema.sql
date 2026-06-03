-- Flyway V1
-- 作用：初始化核心基础表结构（用户、教练、学员、车辆、训练进度、登录令牌）。
-- 与 static/init.sql 的关系：
-- 1) 这是增量迁移链路的起点，不依赖 init.sql 执行。
-- 2) 内容可视为 init.sql 中核心基础表的“可演进版本”子集。
-- 3) 相比 init.sql，额外包含 auth_refresh_token（认证刷新令牌）表。

SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS sys_user (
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

CREATE TABLE IF NOT EXISTS instructor_profile (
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
    CONSTRAINT fk_instructor_profile_user FOREIGN KEY (user_id) REFERENCES sys_user(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='教练档案表';

CREATE TABLE IF NOT EXISTS student_profile (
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
    CONSTRAINT fk_student_profile_user FOREIGN KEY (user_id) REFERENCES sys_user(id),
    CONSTRAINT fk_student_profile_instructor FOREIGN KEY (assigned_instructor_id) REFERENCES instructor_profile(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学员档案表';

CREATE TABLE IF NOT EXISTS student_training_progress (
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

CREATE TABLE IF NOT EXISTS vehicle (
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

CREATE TABLE IF NOT EXISTS instructor_vehicle (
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
    CONSTRAINT fk_instructor_vehicle_instructor FOREIGN KEY (instructor_id) REFERENCES instructor_profile(id),
    CONSTRAINT fk_instructor_vehicle_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicle(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='教练与车辆绑定表';

CREATE TABLE IF NOT EXISTS auth_refresh_token (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    refresh_token VARCHAR(255) NOT NULL,
    expires_at DATETIME NOT NULL,
    revoked TINYINT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_auth_refresh_token (refresh_token),
    KEY idx_auth_refresh_token_user (user_id),
    KEY idx_auth_refresh_token_valid (user_id, revoked, expires_at),
    CONSTRAINT fk_auth_refresh_token_user FOREIGN KEY (user_id) REFERENCES sys_user(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='刷新令牌表';

SET FOREIGN_KEY_CHECKS = 1;
