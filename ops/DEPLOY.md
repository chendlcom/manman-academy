# 慢慢学院 · 部署方案（第一期：零费用 Cloudflare）

## 一、第一期目标架构（\$0/月，Cloudflare Free 档）

| 序号 | 组件 | Cloudflare 服务 | 免费额度（2026 年公开口径） | 用途 |
| --- | --- | --- | --- | --- |
| 1 | 前端页面 | **Workers Static Assets**（或 Pages） | 无限静态带宽 | 托管 `frontend/` 下的 `landing`、`play`、`family`、`platform`、`admin` 页面 |
| 2 | 后端 API | **Cloudflare Workers** | 10 万次请求 / 天 | 处理路由分流（未登录 `/` 介绍页、已登录 `/` 学习主页）、鉴权与全部 `/api/*` |
| 3 | 数据库（SQLite） | **Cloudflare D1** | 500 万行读 / 天、10 万行写 / 天、500 MB / 单库、5 GB 总存储 | 原生托管 SQLite，SQL 语法与现有 SQLite 高度兼容 |
| 4 | 音频与图片 | **Cloudflare R2**（或随 Static Assets 托管） | 10 GB 存储 / 月、**零出站流量费** | 存放 `frontend/assets/audio/`（311 条 MP3，约 11 MB）与 `art/` 插画 |

> [!IMPORTANT]
> **已完成 Cloudflare Workers 适配**：后端已统一迁移为 **TypeScript + Hono**（单一正本，同时支持 Cloudflare Workers + D1 与本机 Node 22 + `node:sqlite`）。`frontend/`（398 个文件、约 12 MB）直接通过 Workers `[assets]` 免费不限流量托管，**第一期无需单独配置 R2**，打包后 Worker 仅约 `658 KiB / gzip 121 KiB`。
> 密码哈希统一采用 PBKDF2-HMAC-SHA256 **`100,000` 次迭代**（符合 Cloudflare 生产 WebCrypto 硬上限）。

## 二、Cloudflare 上线实操清单

### 1. 绑定自定义域名（必须）
- **不要直接给大陆用户发 `*.workers.dev` 或 `*.pages.dev` 默认域名**，这类默认域名在国内极易遭遇阻断或 DNS 污染。
- 把自己的域名 DNS 托管到 Cloudflare，绑定为 Custom Domain（HTTPS 证书由 Cloudflare 全自动签发与续期）。

### 2. 初始化 D1 数据库与一键部署
仓库已固化两份纯净、无私人数据的 D1 迁移 SQL（不含 `PRAGMA` / `BEGIN` / `COMMIT` / `sqlite_sequence`）：
- `backend/migrations/0001_init_schema.sql`：全部 **23 张业务表** + **28 个查询索引**（已补齐 `family_id` / `learner_id` / `agent_token_hash` / `cms_*` 等防全表扫描索引）；
- `backend/migrations/0002_seed_curriculum.sql`：公共课程种子（`cms_stages`、`cms_islands`、`cms_nodes`、`cms_items`、`site_settings`、`schema_meta`），**零私人家庭/孩子/练习数据**。

上线步骤（模板见 [ops/deploy/wrangler.toml.example](deploy/wrangler.toml.example)）：
```bash
# 1. 复制配置模板并创建线上 D1 数据库（把返回的 database_id 填入 wrangler.toml）
cp ops/deploy/wrangler.toml.example wrangler.toml
npx wrangler login
npx wrangler d1 create manman-academy-db

# 2. 本地模拟验证（可选）
npm run cf:init:local
npm run dev:cf

# 3. 初始化线上 D1（内置表数、索引数、种子数与空家庭表校验，幂等可重跑）
npm run cf:init:remote

# 4. 打包预检并部署到 Cloudflare（零费用）
npm run cf:dry-run
npm run cf:deploy
```

### 3. Free 档运行注意点
- **每日限额策略**：D1 Free 档一旦触发当日 500 万行读或 10 万行写上限，查询会报错直到 **UTC 00:00（北京时间 08:00）** 重置。
- **索引必须建齐**：D1 按**扫描行数**而非返回行数计费。所有按 `family_id`、`learner_id`、`created_at` 查询的表都必须走索引，防止全表扫描白白耗光额度。
- **安全模式**：确保环境变量 `MANMAN_ALLOW_UNCLAIMED_DEFAULT=0`，未登录访问 `/api/edu/*` 一律返回 `401`。

### 4. 大陆访问体验提醒
- Cloudflare Free 档在中国大陆**没有境内优化节点**（境内节点需要企业版 + ICP 备案）。日常多数地区可访问，但晚高峰加载音频可能偶发波动。
- 音频响应建议开启长缓存（`Cache-Control: public, max-age=604800`），降低重复跨境拉取。

## 三、二期平滑升级路径

| 序号 | 触发条件 | 升级做法 | 预计费用 |
| --- | --- | --- | --- |
| 1 | 超出 Free 档每日请求或 D1 额度 | 一键升级 **Workers Paid**（含 D1 250 亿行读/月、5,000 万行写/月、单库上限 10 GB、自带 30 天 Time Travel 任意时间点恢复，零带宽费） | **\$5/月**（约 ¥36/月） |
| 2 | 需要标准 PostgreSQL / MySQL | Workers Paid 内置 **Hyperdrive**（边缘连接池与查询缓存，不另收费），直接对接 Neon 或其他外部数据库 | **\$5/月** + 外部库按量费用（Neon 免费层起步） |
| 3 | 大陆晚高峰访问延迟影响口碑 | 复用 [ops/deploy/](deploy/) 下已备好的 `Dockerfile` / `docker-compose.yml` / `nginx.conf.example` / `systemd` 模板切到国内云服务器（如阿里云 ¥99/年续费同价 ECS + 个人 ICP 备案） | 约 ¥99–¥150/年 |

## 备选：本地与自建服务器部署（保留模板）
`ops/deploy/` 同时保留了 Docker、Nginx、systemd 和 macOS launchd 示例模板，以及 `ops/scripts/` 下的本地启动与 SQLite 在线热备脚本（`backup_db.sh`、`restore_db.sh`），方便随时本机运行或未来切回自建服务器。

## 变更记录

| 序号 | 日期 | 变更说明 |
| --- | --- | --- |
| 1 | 2026-12-28 | 移除原 `docs/DEPLOY_CN.md`，将部署方案迁入 `ops/DEPLOY.md`，第一期明确采用零费用 Cloudflare（Workers + D1 + R2）架构。 |
| 2 | 2026-12-28 | 固化 `backend/migrations/`（23 张表 + 28 个索引 + 纯净公共课程种子）与 `ops/scripts/cf_init_d1.sh` 一键初始化脚本，并通过本地 `wrangler d1 --local` 实测。 |
| 3 | 2026-12-29 | 后端统一迁移为 TypeScript + Hono（Cloudflare Workers + D1 与本机 Node 22 + `node:sqlite` 共用一套代码），通过 `wrangler dev --local` Playwright E2E 与 `wrangler deploy --dry-run` 预检。 |
