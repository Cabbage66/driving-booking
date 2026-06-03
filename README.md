# Driving Booking

Driving Booking 是一个驾校业务管理系统，包含管理端、学员/教练端和 Spring Boot 后端服务。系统支持学员报名管理、学习资料、题库刷题、模拟考试、教练排班、预约训练、车辆维护、公告消息和数据统计。

## 项目结构

```text
driving-booking/
├── driving-booking-backend/      # Spring Boot 后端
└── driving-booking-frontend/     # 前端 monorepo
    ├── apps/admin                # 管理端
    ├── apps/portal               # 学员/教练端
    └── packages/                 # 公共业务、鉴权、UI、常量等包
```

## 技术栈

- 后端：Java 21、Spring Boot 3、Spring Security、JWT、MyBatis、MySQL、Flyway
- 前端：React、TypeScript、Vite、pnpm、Ant Design Icons
- 媒体上传：后端本地 `runtime-uploads/` 存储，前端通过 `/api/v1/media/{scene}/{fileName}` 展示

## 功能概览

- 管理端：学员管理、教练档案、车辆管理、学习资料、题库管理、模拟考试配置、公告消息、运营数据看板
- 学员端：在线学习、刷题训练、模拟考试、错题查看、预约排班、学时与评价
- 教练端：排班发布、预约审核、训练记录、学员查看
- 媒体能力：支持本地图片/视频上传展示，也支持网络图片、直链视频和常见视频页面嵌入

## 环境要求

- JDK 21+
- Maven 3.9+
- Node.js 20+
- pnpm 10+
- MySQL 8+

## 后端启动

1. 创建数据库。

```sql
CREATE DATABASE driving_booking DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. 配置数据库连接环境变量。

```bash
export DB_URL='jdbc:mysql://127.0.0.1:3306/driving_booking?useUnicode=true&characterEncoding=utf8&serverTimezone=Asia/Shanghai&allowPublicKeyRetrieval=true&useSSL=false'
export DB_USERNAME='root'
export DB_PASSWORD='your_password'
```

3. 启动后端。

```bash
cd driving-booking-backend
mvn spring-boot:run
```

后端默认地址：

```text
http://localhost:8082/api/v1
```

## 前端启动

```bash
cd driving-booking-frontend
pnpm install
pnpm dev
```

默认端口：

- 学员/教练端：`http://localhost:5171`
- 管理端：`http://localhost:5172`

也可以单独启动：

```bash
pnpm dev:portal
pnpm dev:admin
```

## 媒体上传说明

系统支持以下上传场景：

- `learning-cover`：学习资料封面
- `learning-image`：图文资料图片
- `learning-video`：学习资料视频
- `question-image`：题目图片

上传后的文件会保存到运行目录下的 `runtime-uploads/`。该目录属于运行时数据，不提交到 GitHub。后端会自动创建目录，前端使用接口返回的 `/api/v1/media/...` 地址展示资源。

默认上传限制为单文件 500MB、单次请求 500MB。如需调整，可在启动后端前设置：

```bash
export APP_UPLOAD_MAX_FILE_SIZE=800MB
export APP_UPLOAD_MAX_REQUEST_SIZE=800MB
export APP_UPLOAD_MAX_SWALLOW_SIZE=800MB
```

如果使用网络视频：

- `mp4`、`webm` 等视频直链会直接用播放器播放
- B 站、YouTube 等页面链接会自动转为嵌入式播放器
- 其他普通页面链接会显示可点击的外部打开入口

## 构建与测试

前端：

```bash
cd driving-booking-frontend
pnpm typecheck
pnpm build
```

后端：

```bash
cd driving-booking-backend
mvn clean test
```

## Git 提交说明

根目录 `.gitignore` 已排除以下内容：

- `tools/`
- `example-front/`
- `docs/`
- `runtime-uploads/`
- 归档 zip 文件
- 临时 Python 文件
- 前后端构建产物和依赖缓存

提交前建议检查：

```bash
git status --short
```
