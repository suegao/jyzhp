# 解忧杂货铺

一个前后端分离的「解忧杂货铺」小镇应用：把心事投进卷帘门，在牛奶箱里读陌生人的回信；也可以在深夜后门值班，成为别人的匿名回信人。若 6 小时内无人回信，AI 会在 6–7 小时之间写一封明确标注的自动回信。

- 前端：`namiya-store/`（Next.js App Router + TypeScript + Tailwind CSS + Framer Motion + Zustand + Howler.js）
- 后端：`namiya-api/`（Spring Boot 3.5 + Java 21 + MyBatis-Plus + Flyway + Spring Security）
- 设计文档：[`docs/design.md`](docs/design.md)
- 原型参考：`code_artifact.html`（不参与运行）

## 快速开始

### 1. 启动后端

```bash
cd namiya-api
./mvnw spring-boot:run
```

- 默认使用本地 H2 文件库：`namiya-api/data/namiya.mv.db`
- 接口地址：`http://localhost:8080`
- 本地 Swagger：`http://localhost:8080/swagger-ui.html`
- 健康检查：`http://localhost:8080/actuator/health`

### 2. 启动前端

```bash
cd namiya-store
cp .env.example .env.local
npm install
npm run dev
```

访问 `http://localhost:3000`。前端通过同源 `/api/v1` 请求，由 `next.config.ts` 的 rewrites 转发到 `BACKEND_URL`（默认 `http://localhost:8080`）。

生产构建：

```bash
cd namiya-store
npm run build
npm run start
```

## 配置

### 后端环境变量

参考 `namiya-api/.env.example`：

| 变量 | 说明 |
|---|---|
| `JWT_SECRET` | Access Token 签名密钥，至少 32 字节，生产必须替换 |
| `COOKIE_SECURE` | 生产 HTTPS 环境设为 `true` |
| `AI_MODE` | `stub`（本地/测试）或 `openai`（生产） |
| `AI_BASE_URL` / `AI_API_KEY` / `AI_MODEL` | OpenAI 兼容协议地址、密钥与模型 |
| `AI_ENABLED` | 是否启用 AI 兜底任务 |
| `DB_URL` / `DB_USERNAME` / `DB_PASSWORD` | `mysql` profile 使用 |

本地和测试 profile 默认 `AI_MODE=stub`，不会访问真实模型；生产必须显式设置 `AI_MODE=openai` 并配置密钥。

### 切换 MySQL

```bash
cd namiya-api
SPRING_PROFILES_ACTIVE=mysql \
DB_URL='jdbc:mysql://localhost:3306/namiya?useUnicode=true&characterEncoding=utf8&serverTimezone=UTC&connectionTimeZone=UTC&forceConnectionTimeZoneToSession=true' \
DB_USERNAME=namiya \
DB_PASSWORD=change-me \
./mvnw spring-boot:run
```

MySQL 迁移脚本在 `src/main/resources/db/migration/mysql`。当前环境未安装 MySQL/Docker，因此该 profile 尚未在本机实际启动验证。

## 测试

```bash
# 后端
cd namiya-api && ./mvnw test

# 前端
cd namiya-store
npm run lint
npm run typecheck
npm test
npm run build

# 端到端（需先启动后端与前端；使用本机 Chrome）
npx playwright test
```

Playwright 用例覆盖：两个账号投信 → 抽信 → 回信 → 牛奶箱 → 感谢卡 → 回音壁、危机词弹窗、移动端无横向滚动。

## 声音资源

`namiya-store/public/sounds/*.mp3` 当前由脚本生成的占位音效：

```bash
cd namiya-store
npm run generate:sounds
```

上线前请替换为有明确授权的真实录音（雨声、推门、拆信、盖章、铃音）。

## 首期限制

- 只支持邮箱 + 密码，不含邮箱验证和找回密码。
- 无运营后台、举报/封禁工作流。
- 无 WebSocket，未读状态通过 30 秒轮询与窗口聚焦刷新。
- AI 真实模型调用和 MySQL 8 迁移需要在配置好外部服务的环境中再验证。
