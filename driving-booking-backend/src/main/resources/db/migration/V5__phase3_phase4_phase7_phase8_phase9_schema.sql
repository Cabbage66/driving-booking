-- Flyway V5
-- 作用：落地 Phase 3/4/7/8/9 的学习内容、题库练习、模拟考试、车辆维修、公告消息等表。
-- 与 static/init.sql 的关系：
-- 1) 这是在 V1~V4 基础上的结构增量脚本。
-- 2) 覆盖 init.sql 中学习/题库/通知/维修相关模块，并按后续实现补充字段与索引（如考试题目快照 JSON 等）。

CREATE TABLE IF NOT EXISTS learning_category (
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

CREATE TABLE IF NOT EXISTS learning_material (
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
    CONSTRAINT fk_learning_material_category FOREIGN KEY (category_id) REFERENCES learning_category(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学习资料表';

CREATE TABLE IF NOT EXISTS learning_record (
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
    CONSTRAINT fk_learning_record_student FOREIGN KEY (student_id) REFERENCES student_profile(id),
    CONSTRAINT fk_learning_record_material FOREIGN KEY (material_id) REFERENCES learning_material(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学习记录表';

CREATE TABLE IF NOT EXISTS question_bank (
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
    KEY idx_question_bank_type (question_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='题库表';

CREATE TABLE IF NOT EXISTS question_practice_record (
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
    CONSTRAINT fk_qpr_student FOREIGN KEY (student_id) REFERENCES student_profile(id),
    CONSTRAINT fk_qpr_question FOREIGN KEY (question_id) REFERENCES question_bank(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='刷题记录表';

CREATE TABLE IF NOT EXISTS mock_exam_record (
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

CREATE TABLE IF NOT EXISTS vehicle_maintenance (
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

CREATE TABLE IF NOT EXISTS sys_notice (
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
    CONSTRAINT fk_sys_notice_publisher FOREIGN KEY (publisher_id) REFERENCES sys_user(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统公告表';

CREATE TABLE IF NOT EXISTS sys_message (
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
    CONSTRAINT fk_sys_message_user FOREIGN KEY (user_id) REFERENCES sys_user(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统消息表';

CREATE INDEX idx_learning_material_subject_status ON learning_material(subject_type, status);
CREATE INDEX idx_learning_record_student_status ON learning_record(student_id, study_status);
CREATE INDEX idx_question_bank_subject_status ON question_bank(subject_type, status);
CREATE INDEX idx_qpr_student_question ON question_practice_record(student_id, question_id);
CREATE INDEX idx_notice_status_time ON sys_notice(publish_status, publish_time);
CREATE INDEX idx_message_unread ON sys_message(user_id, is_read, send_time);
