# 解忧杂货铺 · 项目设计文档

> 版本：2026-12-15 初版
> 状态：已按本设计完成首期可运行实现，MySQL 生产 profile 已准备但未在本机验证。

## 1. 背景与目标

仓库最初只有一个静态原型 `code_artifact.html`：Tailwind CDN、原生 CSS/JS、localStorage、Web Audio 合成音效。原型确定了视觉方向和四个场景，但数据、鉴权、回信规则都停留在浏览器本地，无法支撑真实用户之间的信件流转。

本项目在保留原型视觉气质的前提下，搭建前后端分离的正式应用：

| 项 | 决策 |
|---|---|
| 前端 | `namiya-store/`，Next.js App Router + React 19 + TypeScript strict + Tailwind CSS v4 + Framer Motion + Zustand + Howler.js + react-zoom-pan-pinch |
| 后端 | `namiya-api/`，Spring Boot 3.5 + Java 21 + Maven + MyBatis-Plus + Spring Security + Flyway |
| 存储 | 本地 H2 文件库；生产通过 `mysql` profile 切换 MySQL |
| 账号 | 邮箱 + 密码；首期不做邮箱验证与找回密码 |
| 回信 | 任意登录用户可互助回信；一封来信只接受一封回信，先到先得 |
| AI 兜底 | 6 小时内无人回信时，在 6–7 小时之间的随机时刻由 AI 回信；真人先回则取消 |
| AI 协议 | OpenAI 兼容 chat completions，通过环境变量配置厂商 |
| 隐私 | 信件默认私密；作者可选匿名公开，且仅已回信公开信进入回音壁 |
| 危机干预 | 客户端即时提示 + 服务端强制拦截；高危内容不落库、不进公开池、不交给 AI |

## 2. 产品范围与核心流程

### 角色

- 游客：浏览小镇地图、回音壁，注册/登录。
- 登录用户：投信、查看牛奶箱、写感谢卡、公开/撤回信件、在后门回信。
- 系统：AI 兜底任务、限流、内容安全检查。

首期不设独立运营后台，任意登录用户都有回信权。

### 核心闭环

1. **注册/登录**：邮箱 + 密码。未登录用户进入投信、后门或牛奶箱时弹出登录/注册层；登录后回到原场景。
2. **投信**：选择信纸、笔名、标签、是否「只需倾听」、是否匿名公开、是否允许 AI 兜底；提交前客户端即时检查危机词，服务端再次强制校验。
3. **等待回信**：信件进入待回信池。开启 AI 兜底时创建 AI 任务。
4. **真人回信**：登录用户从后门随机抽一封待回信信件，获得 15 分钟领取凭证；拆信、写回信、提交。每个用户同时只能持有一封领取中的信，换一封会释放上一封。
5. **AI 兜底**：任务在投信后 6–7 小时的随机时刻触发；到点仍无真人回信则生成一封标注为「自动回信」的内容；真人先回则任务取消。
6. **牛奶箱**：作者查看自己的全部信件、未读状态、回信内容；打开回信标记已读；可留下感谢卡。
7. **回音壁**：展示明确选择公开且已收到回信的信件，只展示笔名、标签、正文、回信和时间，不展示邮箱或用户 ID；作者可撤回公开。

### 明确移除的原型逻辑

- 取信暗号、暗号检索、凭证暗号：由账号登录与牛奶箱列表替代。
- 「快进至明早 8:00」和写死的 08:00 承诺：改为真实异步等待、轮询刷新与 6–7 小时 AI 说明。
- localStorage 中的全局信件数据和「重置演示数据」：信件只存后端。
- 回音壁静态示例故事：改为真实公开信件。
- 原生 Web Audio 合成音效：改为 Howler.js 加载 `public/sounds` 下的 mp3。

### 信件状态

- `WAITING`：等待真人或 AI 回信。
- `REPLIED`：已有唯一一封回信。
- 领取租约不单独作为状态，使用 `claimedBy`、`claimExpiresAt`、`claimTokenHash` 表达，避免超时状态难恢复。

## 3. 总体架构

```text
浏览器
  │ HTTPS / 同源 /api/v1
  ▼
Next.js (namiya-store) ── 页面、交互、本地 UI 状态
  │ dev: rewrites；生产: Nginx/Traefik 反向代理
  ▼
Spring Boot (namiya-api) ── 鉴权、信件、回信、调度、AI、校验
  ├── H2（local/test）→ MySQL（mysql profile）
  └── OpenAI 兼容接口（定时任务调用）
```

浏览器统一请求同源 `/api/v1`，Next.js 开发环境通过 `next.config.ts` 重写转发到 Spring Boot；生产由反向代理把 `/` 交给 Next.js、`/api` 交给后端，保持 refresh cookie 同源。

仓库结构：

```text
jyzhp/
├── namiya-store/       # Next.js 前端
├── namiya-api/         # Spring Boot 后端
├── docs/               # 设计文档
├── README.md
└── code_artifact.html  # 原型参考，不参与运行
```

## 4. 数据模型

所有时间使用 UTC `Instant` 入库，API 返回 ISO-8601；主键使用 UUID 字符串。

| 表 | 关键字段与约束 |
|---|---|
| `users` | `id`、`email`（唯一，小写）、`password_hash`、`status`、`created_at`、`updated_at` |
| `refresh_tokens` | `id`、`user_id`、`family_id`、`token_hash`（唯一）、`expires_at`、`revoked_at`、`created_at` |
| `letters` | `id`、`author_id`、`pen_name`、`tag`、`paper`、`content`、`is_listen_only`、`visibility`、`is_allow_ai_fallback`、`status`、`claimed_by`、`claim_token_hash`、`claim_expires_at`、`created_at`、`updated_at`、`replied_at`、`version` |
| `replies` | `id`、`letter_id`（唯一）、`source`（HUMAN/AI）、`responder_id`、`content`、`read_at`、`created_at` |
| `ai_reply_tasks` | `id`、`letter_id`（唯一）、`due_at`、`deadline_at`、`status`、`attempts`、`next_attempt_at`、`locked_until`、`last_error`、`created_at`、`updated_at` |
| `letter_thanks` | `id`、`letter_id`（唯一）、`author_id`、`message`、`created_at` |

关键索引：`letters(author_id, created_at)`、`letters(status, created_at)`、`letters(visibility, replied_at)`、`replies(letter_id)`、`ai_reply_tasks(status, due_at)`、`refresh_tokens(user_id)`。

关键不变量：

- 只有作者能读取自己的私密信、标记已读、写感谢卡、修改公开状态。
- 回信人不能抽到或回复自己的信；只能回复 WAITING 且持有有效领取凭证的信。
- 公开信只有已收到回信才会出现在回音壁；公开 DTO 不含邮箱、用户 ID、回信人 ID 和领取凭证。
- `replies.letter_id` 唯一约束是真人-AI 竞争时的最终裁决。

Flyway 迁移按数据库厂商拆分：`db/migration/h2` 与 `db/migration/mysql`。

## 5. 后端设计

### 5.1 分层与配置

- 包结构：`common`、`config`、`security`、`domain`、`entity`、`dto`、`mapper`、`service`、`ai`、`controller`。
- Controller 只做协议转换，Service 负责业务和事务，Mapper 负责 SQL；接口不暴露实体。
- local profile 使用 H2 文件库 `jdbc:h2:file:./data/namiya;MODE=MySQL;DATABASE_TO_LOWER=TRUE`。
- test profile 使用内存 H2；mysql profile 读取 `DB_URL`、`DB_USERNAME`、`DB_PASSWORD`。
- 使用 `app.cors.allowed-origins` 控制跨域来源，默认为空（同源代理模式）。

### 5.2 鉴权

- 密码使用 BCrypt 哈希；邮箱统一小写。
- Access Token 为 15 分钟 JWT，只保存在前端内存；Refresh Token 为 30 天随机 opaque token，哈希后存库，放在 `HttpOnly + Secure(可配置) + SameSite=Lax + Path=/api/v1/auth` cookie。
- Refresh 采用轮换机制；检测到旧 token 重放时撤销整个 token family。
- 首期不提供邮箱验证和找回密码，这是已知限制。

### 5.3 投信、抽信与并发

- 投信服务端校验字段、长度、枚举与危机词；命中高危词返回 `CRISIS_SUPPORT_REQUIRED` 及援助资源，不落库、不创建 AI 任务。
- 抽取时排除自己的信和有效领取中的信；随机候选后使用带 `version` 的条件更新抢占。领取 15 分钟有效，凭证只返回一次，数据库只存哈希。
- 回信事务校验凭证、状态和是否已有回信；先条件更新信件再插入唯一回信，并取消 AI 任务。冲突返回 409，前端保留草稿。
- 回信内容检查长度、空白与严重辱骂/自伤诱导词；`listenOnly` 信件提醒值班人只倾听、不给建议。

### 5.4 AI 任务

- `due_at = created_at + 6h + random[0, 1h)`，`deadline_at = created_at + 7h`。
- 定时任务每 30 秒恢复过期锁、扫描到期任务，并用条件更新抢占；调用模型时不在数据库事务内持有锁。
- 写入前再次确认信件仍为 WAITING；真人已回则取消任务。唯一约束发现竞争时取消 AI 任务。
- 失败按 1/5/15 分钟退避重试，不超过 deadline；最终失败保持 WAITING 给真人接手，不伪造成功回信。
- `AI_MODE=stub` 仅用于 local/test；生产设置 `AI_MODE=openai` 并配置 `AI_BASE_URL`、`AI_API_KEY`、`AI_MODEL`。
- 输出守卫检查：长度 60–800 字，不含提示词泄露、真人冒充、诊断/用药断言、自伤诱导或 Markdown 代码块。
- UI 将 AI 回信明确标注为「自动回信」；用户可关闭 AI 兜底，只等待真人。

### 5.5 API

统一响应：成功 `{ data, requestId }`；失败 `{ error: { code, message, fields?, details? }, requestId }`。分页使用 cursor。

| 模块 | 接口 | 说明 |
|---|---|---|
| 认证 | `POST /api/v1/auth/register`、`/login`、`/refresh`、`/logout`；`GET /api/v1/auth/me` | 注册、登录、刷新、退出、当前用户与未读数 |
| 信件 | `POST /api/v1/letters` | 投信 |
| 信件 | `GET /api/v1/letters/mine`、`GET /api/v1/letters/{id}`、`GET /api/v1/letters/unread-count` | 作者查看自己的信 |
| 信件 | `POST /api/v1/letters/{id}/read`、`/thanks`；`PATCH /api/v1/letters/{id}/visibility` | 已读、感谢卡、回信后公开/撤回 |
| 后门 | `POST /api/v1/desk/draw`、`POST /api/v1/desk/letters/{id}/release`、`POST /api/v1/desk/letters/{id}/reply` | 抽信、释放领取、提交唯一回信 |
| 回音壁 | `GET /api/v1/echo-wall` | 公开且已回信的分页列表 |

开发环境开放 Swagger UI（`/swagger-ui.html`）。登录、注册、投信、抽信、回信按用户/IP 配置化限流；错误码包含 `AUTH_*`、`VALIDATION_FAILED`、`CRISIS_SUPPORT_REQUIRED`、`LETTER_ALREADY_REPLIED`、`NO_LETTER_AVAILABLE`、`CLAIM_EXPIRED`、`CLAIM_INVALID`、`RATE_LIMITED` 等。

## 6. 前端设计

### 6.1 目录

```text
namiya-store/
├── public/{images,sounds}/
├── e2e/
├── scripts/generate-sounds.mjs
└── src/
    ├── app/                    # layout、page、globals.css；只放页面路由
    ├── components/
    │   ├── map/                # TownMap、TownArtwork、AtmosphereCanvas
    │   ├── scenes/             # 四场景及其子组件
    │   ├── hud/                # TopHud、BottomDock、AuthDialog、CrisisDialog
    │   └── ui/                 # SealButton、PaperSheet、ModalShell、Toaster
    ├── store/                  # useUiStore、useAuthStore、useToastStore
    ├── hooks/                  # useSound、useCrisisCheck、useInbox、useEchoWall
    ├── lib/                    # api、session、errors、format、cn、soundManager
    ├── types/                  # API、认证、信件类型
    └── constants/              # 标签、信纸、场景、危机资源
```

`src/lib/api.ts` 是唯一网络请求入口，负责同源 `/api/v1`、错误解析、401 时串行 refresh 并重试一次；组件内不直接 `fetch`。所有 API 类型定义在 `src/types/`，不使用 `any`。

### 6.2 页面与状态

- `/` 为小镇主页面，场景以弹窗呈现，活动场景与 `?scene=` 同步，支持浏览器前进后退。
- `page.tsx` / `layout.tsx` 保持 Server Component，交互入口使用 `'use client'`。
- Zustand 只保存 UI 状态：昼夜主题、音效/雨声开关、当前场景；主题和声音偏好持久化到本地，服务器数据不写 localStorage。
- Access Token 只驻留内存，页面加载时静默 refresh 恢复会话；登录后每 30 秒、窗口聚焦或重新可见时刷新未读数。
- 提交按钮统一有 `isSubmitting`/禁用态；失败保留输入草稿；领取或回信冲突时保留草稿并提示换一封。

### 6.3 四个场景

- **投信口**：卷帘门插画、信纸切换、随机笔名、五标签、倾听开关、私密/公开、AI 兜底开关、危机提示和投递凭证；不再生成取信暗号。
- **后门**：3D 推门、随机抽信、火漆拆信、读信和回信；领取到期/提交冲突提示；可换一封或掩门释放领取。
- **牛奶箱**：自己的信件列表、状态筛选、未读回信、掀盖取信、感谢卡、公开/撤回回音壁；删除暗号过滤和快进按钮。
- **回音壁**：公开已回信列表、分页加载、匿名卡片；不出现邮箱/用户 ID。

### 6.4 视觉、动效与音频

- Tailwind v4 语义 token 定义深夜、破晓、灯光、和纸、牛皮纸、淡蓝笺、朱砂、墨灰等颜色；日夜切换由 `data-theme` 驱动。
- 字体通过 `@fontsource` 自托管（Noto Serif SC / Noto Sans SC / Ma Shan Zheng），不依赖运行时 Google Fonts。
- 小镇使用内联 SVG；地图使用 `react-zoom-pan-pinch`；提灯使用 Framer Motion transform 动画；Canvas 雨滴/尘埃层限制 DPR 并在页面隐藏时暂停。
- 动画统一使用 transform/opacity/filter，支持 `prefers-reduced-motion`。
- `useSound` 封装 Howler.js，首次用户手势解锁音频，受全局静音开关控制；音频失败静默降级。
- 手机端弹窗为底部面板，使用 `max-w-*` 与 `md:` 断点；弹窗具备焦点管理、ESC 关闭与 ARIA 标注。

> 当前 `public/sounds/*.mp3` 由 `scripts/generate-sounds.mjs` 合成的占位音效，用于验证交互和循环播放。上线前应替换为有明确授权的真实雨声、推门、拆信、盖章录音。

## 7. 安全、隐私与危机干预

- 所有读取、已读、感谢、公开操作按 `author_id` 做水平权限校验；回信校验领取凭证和回信人。
- 危机词客户端即时提示，服务端权威拦截；援助资源集中配置，上线前需核验热线号码。
- 公开信由作者明确选择，公开前提示不要填写真实信息；公开内容只暴露笔名与正文/回信。
- 信件正文、回信正文、密码、token、邮箱不写入日志；日志保留 requestId 与内部 ID。
- React 默认文本渲染避免 XSS，不使用 `dangerouslySetInnerHTML`；生产需配置 CSP、HTTPS、`COOKIE_SECURE=true`、数据库最小权限和环境变量密钥。
- 已知限制：首期无邮箱验证与找回密码；运营后台、举报/封禁机制尚未实现，正式开放前需补齐。

## 8. 测试与验收

- 后端：`NamiyaFlowIntegrationTest` 覆盖注册登录、refresh 轮换、投信、危机拦截、抽信、唯一回信、已读、感谢卡、公开/撤回、回音壁匿名字段、AI 兜底、真人先回取消 AI。运行 `./mvnw test`。
- 前端：Vitest 覆盖危机词识别；运行 `npm test`、`npm run lint`、`npm run typecheck`、`npm run build`。
- 端到端：Playwright 使用本机 Chrome 跑通注册 → 投信 → 抽信 → 回信 → 牛奶箱 → 感谢卡 → 回音壁、危机弹窗、移动端无横向滚动。运行 `npx playwright test`（需要前后端已启动）。
- 已完成的端到端验收：上述三条 Playwright 用例均通过；后端 5 条集成测试通过；H2 本地启动、Next.js 生产构建通过。
- 未在本机验证：真实 OpenAI 兼容模型调用（仅使用 stub 验证调度与输出守卫流程）；MySQL 8 + Flyway 实际迁移（当前环境无 Docker/MySQL）；真实音频素材与生产反向代理部署。

## 9. 未纳入首期

邮箱验证与找回密码、运营后台、举报/封禁工作流、图片/语音信件、私信和关系链、邮件/短信通知、WebSocket 实时推送、多封回信、非 OpenAI 兼容协议适配、排行榜或积分体系。
