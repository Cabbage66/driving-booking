-- Flyway V3
-- 作用：在既有表上补充复合索引，优化检索与列表查询性能。
-- 与 static/init.sql 的关系：
-- 1) 这是在 V1（及后续已存在表）上的“性能增量”脚本。
-- 2) init.sql 已包含部分索引定义；本文件专注于补充迁移阶段新增/调整的查询索引。

CREATE INDEX idx_student_profile_enrollment_subject ON student_profile (enrollment_status, current_subject);
CREATE INDEX idx_instructor_profile_status_subject ON instructor_profile (status, teach_subject);
CREATE INDEX idx_instructor_vehicle_primary_status ON instructor_vehicle (instructor_id, is_primary, status);
