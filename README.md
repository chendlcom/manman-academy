# 慢慢学院（Manman Academy）

> **不着急，慢慢来——把世界弄真懂。**
>
> 我们不在乎孩子考多少分，而在乎孩子真的学习并理解了什么。在 AI 时代，真正稀缺的是独立思想、愿意追问到底的钻研精神，以及具备活力的生活态度。

慢慢学院是一个永久免费、无广告、家庭数据严格隔离的互动陪学 Web 应用，专为 iPad 与桌面浏览器优化。

## 目录结构

代码库严格分为 **前端（`frontend/`）**、**后端（`backend/`）**、**运维工具（`ops/`）** 三大部分：

```text
manman-academy/
├── frontend/
│   ├── landing/       # 未登录首页：纯产品介绍 + 家长注册/登录入口（/ 与 /about）
│   ├── play/          # 孩子学习主页（登录后 / 直达，含 S1 玩具箱与 S2/S3 群岛）
│   ├── family/        # 家长家庭管理后台（/family，大人锁后进入）
│   ├── platform/      # 平台管理员后台（/platform，课程 CMS、多家庭脱敏管理）
│   ├── admin/         # 后台入口选择页（/admin）
│   └── assets/        # 自托管静态资源：art/、audio/（311 条 MP3）、vendor/（hanzi-writer）
├── backend/
│   ├── src/           # 统一 TypeScript + Hono 后端（worker.ts / node-server.ts / app.ts / db / lib / services / data）
│   ├── migrations/    # Cloudflare D1 / SQLite 建表与纯净课程种子 SQL
│   └── tests/         # 单元测试（api.test.ts）
├── ops/
│   ├── DEPLOY.md      # 部署方案（第一期：零费用 Cloudflare Workers + D1 + Static Assets）
│   ├── scripts/       # cf_init_d1.sh, run_local.sh, backup_db.sh, restore_db.sh, healthcheck.sh, build_assets.py
│   ├── deploy/        # wrangler.toml.example, Dockerfile, docker-compose.yml, nginx.conf.example, systemd & launchd 示例
│   └── .env.example   # 运行环境变量模板
└── README.md
```

## 核心路由与登录流转

| 序号 | 路径 | 访问状态 | 页面内容 |
| --- | --- | --- | --- |
| 1 | `/` | 未登录 | 慢慢学院纯介绍页 + 注册（含孩子阶段 S1–S3 选择）/ 登录 |
| 2 | `/` | 已登录 | 直接呈现孩子的学习主页（iPad 添加到主屏幕后秒进） |
| 3 | `/about` | 任意 | 始终展示介绍页，便于已登录家长分享给朋友 |
| 4 | `/family` | 已登录 | 家庭管理后台（孩子档案、主题开关、过程记录与 AI 辅导建议） |
| 5 | `/platform` | 管理员 | 平台运营后台（公共课程 CMS、多家庭脱敏视图、留言与系统设置） |
| 6 | `/api/edu/health` | 公开 | 服务健康检查（含音频数量与模式状态） |

> 默认以**公网安全模式**运行（`MANMAN_ALLOW_UNCLAIMED_DEFAULT=0`），未登录访问受保护 API 一律返回 `401`。

## 本地启动与测试

需要 Node.js 22+（内置 `node:sqlite`，零原生编译依赖）。

```bash
# 1. 安装依赖（首次）
npm install

# 2. 启动本机 Node 服务（默认 http://127.0.0.1:8788）
./ops/scripts/run_local.sh

# 3. 本地模拟 Cloudflare Workers + D1
npm run cf:init:local
npm run dev:cf

# 4. 类型检查与单元测试
npm run typecheck
npm test
```

## 运维与部署

- **第一期上线方案（零费用 Cloudflare：Workers + D1 + Static Assets）**：见 [ops/DEPLOY.md](ops/DEPLOY.md)（附 [ops/deploy/wrangler.toml.example](ops/deploy/wrangler.toml.example)）。后端已采用统一 TypeScript + Hono 源码，支持直接 `npm run cf:deploy` 零费用部署。
- **数据库备份与恢复**：
  ```bash
  ./ops/scripts/backup_db.sh
  ./ops/scripts/restore_db.sh backups/manman_academy-YYYYMMDD-HHMMSS.db.gz
  ```
- **重建语音与笔顺资源**（幂等，已有文件自动跳过）：
  ```bash
  python3 ops/scripts/build_assets.py
  ```

## 变更记录

| 序号 | 日期 | 变更说明 |
| --- | --- | --- |
| 1 | 2026-12-28 | 初始化慢慢学院独立代码库（前端 / 后端 / 运维工具三分结构），新增纯介绍落地页与注册直达孩子主页流转。 |
| 2 | 2026-12-28 | 移除 `docs/` 目录，将部署方案迁至 `ops/DEPLOY.md` 并改为第一期零费用 Cloudflare（Workers + D1 + R2）方案。 |
| 3 | 2026-12-29 | 后端统一迁移为 TypeScript + Hono（Cloudflare Workers + D1 与本机 Node 22 + `node:sqlite` 双运行），移除旧 Python 后端与废弃 `admin.js`。 |
