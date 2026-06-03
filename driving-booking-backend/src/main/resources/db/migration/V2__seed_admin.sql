-- Flyway V2
-- 作用：写入系统初始管理员账号（幂等插入）。
-- 与 static/init.sql 的关系：
-- 1) 这是在 V1 基础上的“数据增量脚本”，不是结构脚本。
-- 2) init.sql 主要是全量建表快照，不承担该管理员种子数据初始化职责。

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
) ON DUPLICATE KEY UPDATE username = username;
