# 慢慢学院（Manman Academy）

> **不着急，慢慢来，把世界真的弄懂。**
>
> 我们不在乎孩子考多少分，而在乎孩子真的学习并理解了什么。在 AI 时代，真正稀缺的是独立思想、愿意追问到底的钻研精神，以及具备活力的生活态度。

慢慢学院是一个永久免费、无广告、家庭数据严格隔离的互动陪学 Web 应用，专为 iPad、安卓/鸿蒙平板与桌面浏览器优化。

**在线访问地址：[https://mma.devinchen.cc/](https://mma.devinchen.cc/)**（注册家庭账号后直达孩子学习主页；支持「添加到主屏幕」无地址栏全屏使用）

## 界面预览

以下画面来自本地演示环境，家庭、孩子与练习记录均为虚构数据。

### 孩子学习主页

在左上角解锁并切换孩子后，刷新当前标签页会回到这个孩子的学习主页。不同标签页可以各自选择孩子，家庭默认档案不变。切换家庭或原档案被归档后，页面会使用当前家庭可用的默认档案。监护人模拟不会覆盖孩子的选择，刷新后仍需重新解锁才能切换角色。

左上角圆环显示当前等级和升级进度，旁边的星星跨天、跨阶段累计。选错只扣当天在该阶段攒的星星。每个阶段达到每日获星上限后，当天继续练习不加星也不扣星。点击等级可查看 20 级成长路线。地图上的星星单独记录当前阶段各岛的通关进度。

![S3 学习主页，显示成长等级、累计星星、护眼倒计时和五个主题岛](.github/screenshots/play-student.png)

### 家庭管理后台

「家庭与孩子」把每个孩子的阶段、等级和近 7 天练习放在一张卡片里。点「成长数据」可查看趋势，点「编辑档案」再调整偏好。各主要指标旁设有圆形 `!` 说明图标，悬停或点击即可查看含义与算法（平台后台与学习主页家长弹窗同款）。

![家庭与孩子，两个孩子分别使用 S3 和 S2](.github/screenshots/family-admin.png)

<details>
<summary>查看「过程与 AI 辅导」的每日趋势与模块分布</summary>

按孩子切换近 7、14 或 30 天，比较练习量、陪学时长和独立完成率。点趋势图上的日期查看当天明细。

![近 14 天成长数据和每日趋势](.github/screenshots/family-analytics.png)

</details>

<details>
<summary>查看家长端的等级与星星保护说明</summary>

在「过程与 AI 辅导」点击「规则说明」，或从「关于」页底部打开。每日上限按当天获得的星星计算，扣星不会增加可获星的额度。

![家长端的获星规则、扣星保护与成长阶梯](.github/screenshots/family-level-rules.png)

</details>

### 平台管理后台

「家庭概览」显示注册家庭、在用角色、累计练习和待回复留言。注册家庭列表直接显示每户的 Agent API 开启状态和 LLM 配置状态，窄屏时显示在家庭名下方。点击行首三角或家庭所在行，就能在下方查看每个孩子的当前等级、跨阶段累计星星和练习统计。可以同时展开多户对照。联系方式默认收起。

![注册家庭列表中的 Agent API、LLM 与家庭状态](.github/screenshots/platform-admin.png)

<details>
<summary>查看家庭详情与公共课程管理</summary>

![注册家庭行内展开，对照孩子的等级、星星和练习统计](.github/screenshots/platform-detail.png)

在「公共课程」选择阶段，展开主题查看所属关卡。阶段维护和条目库各有独立入口。

![筛选 S3 后展开英语岛，查看关卡](.github/screenshots/platform-cms.png)

</details>

更多操作见[平台管理后台使用说明](docs/PLATFORM_ADMIN.md)。

## 目录结构

代码库严格分为 **前端（`frontend/`）**、**后端（`backend/`）**、**运维工具（`ops/`）** 三大部分：

```text
manman-academy/
├── frontend/
│   ├── landing/       # 未登录首页：纯产品介绍 + 家长注册/登录入口（/、/home 与 /about）
│   ├── play/          # 孩子学习主页（登录后 / 直达，含 S1 玩具箱与 S2/S3 群岛）
│   ├── family/        # 家庭管理后台（/family，家庭账号登录）
│   ├── platform/      # 平台管理后台（/platform，家庭概览、公共课程、留言中心、系统设置）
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
├── docs/
│   ├── PLATFORM_ADMIN.md # 平台操作、统计口径和截图更新
│   └── LEVEL_SYSTEM.md # 等级与获星机制说明（Lv.1–Lv.20、防刷分、选错扣星与时长口径）
└── README.md
```

## 核心路由与登录流转

| 序号 | 路径 | 访问状态 | 页面内容 |
| --- | --- | --- | --- |
| 1 | `/` | 未登录 | 慢慢学院纯介绍页 + 注册（含孩子阶段 S1–S3 选择）/ 登录 |
| 2 | `/` | 已登录 | 直接呈现孩子的学习主页（iPad 添加到主屏幕后秒进） |
| 3 | `/home`（兼容 `/about`） | 任意 | 始终展示介绍页，便于已登录家长随时查看或分享给朋友 |
| 4 | `/family` | 已登录 | 家庭与孩子、阶段与主题、过程与 AI 辅导、留言反馈、关于 |
| 5 | `/platform` | 管理员 | 家庭概览、公共课程、留言中心、系统设置，使用独立的平台账号登录 |
| 6 | `/api/edu/health` | 公开 | 服务健康检查（含音频数量与模式状态） |

> 默认以**公网安全模式**运行（`MANMAN_ALLOW_UNCLAIMED_DEFAULT=0`），未登录访问受保护 API 一律返回 `401`。

## 产品与机制文档

- [平台管理后台使用说明](docs/PLATFORM_ADMIN.md)涵盖家庭详情、公共课程、留言、系统设置与审计。
- [等级与获星机制说明（Lv.1–Lv.20）](docs/LEVEL_SYSTEM.md)：累计星星、防重复刷分、分阶段日上限（S1:6 / S2:15 / S3+:30）、历史星星与跨阶段保护、陪学时长估算口径与 20 级成长阶梯表。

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

- **第一期上线方案（零费用 Cloudflare：Workers + D1 + Static Assets）**：见 [ops/DEPLOY.md](ops/DEPLOY.md)。复制[入口模板](ops/deploy/wrangler.toml.example)与[内部 API 模板](ops/deploy/wrangler.api.toml.example)，两者绑定同一个 D1。`npm run cf:deploy` 先部署内部 API，再部署入口。
- **数据库备份与恢复**：
  ```bash
  ./ops/scripts/backup_db.sh
  ./ops/scripts/restore_db.sh backups/manman_academy-YYYYMMDD-HHMMSS.db.gz
  ```
- **重建语音与笔顺资源**（幂等，已有文件自动跳过）：
  ```bash
  python3 ops/scripts/build_assets.py
  ```

## 关于作者

**德文陈（Devin Chen）**——创业者、内容创作者、AI 研究者、慢慢学院发起人。

2007 年进入软件行业，曾先后在**阿里巴巴（资深开发）**、**华为（技术专家）**长期从事软件架构、工程能力、质量效率与大型研发组织实践。2025 年离开大厂后投入真实创业、内容创作与 AI 研究，发起健康与品质商品严选平台「汤姆店」，并结合家庭陪学实践持续打磨免费的「慢慢学院」。

长期关注 AI 与科技趋势、中年与职场转型、创业与商业实践，以及人在变化中的认知与成长。

- 个人主页：[https://devinchen.cc/](https://devinchen.cc/)
- 慢慢学院在线版：[https://mma.devinchen.cc/](https://mma.devinchen.cc/)
- 内容平台：公众号 · 视频号 · 抖音（搜索 **德文陈**）

## 变更记录

| 序号 | 日期 | 变更说明 |
| --- | --- | --- |
| 1 | 2026-12-28 | 初始化慢慢学院独立代码库（前端 / 后端 / 运维工具三分结构），新增纯介绍落地页与注册直达孩子主页流转。 |
| 2 | 2026-12-28 | 移除 `docs/` 目录，将部署方案迁至 `ops/DEPLOY.md` 并改为第一期零费用 Cloudflare（Workers + D1 + R2）方案。 |
| 3 | 2026-12-29 | 后端统一迁移为 TypeScript + Hono（Cloudflare Workers + D1 与本机 Node 22 + `node:sqlite` 双运行），移除旧 Python 后端与废弃 `admin.js`。 |
| 4 | 2026-12-29 | 补充在线访问地址 `https://mma.devinchen.cc/`、更新 `/home` 路由说明，并新增作者德文陈介绍。 |
| 5 | 2026-12-29 | 修正标语为「把世界真的弄懂」，并新增学生端、家庭管理端、平台管理端三张脱敏演示截图。 |
| 6 | 2026-12-29 | 更新双 Worker 部署入口。 |
| 7 | 2026-12-30 | 新增 [docs/LEVEL_SYSTEM.md](docs/LEVEL_SYSTEM.md)，完整记录 Lv.1–Lv.20 等级阶梯、获星防刷、选错扣星与时长估算口径并链接至 README。 |
| 8 | 2026-12-30 | 平台管理后台按家庭后台样式重新分层，统一近 7 天练习口径，更新三端截图与操作说明。 |
| 9 | 2026-12-30 | 注册家庭恢复行首三角展开，更新概览和行内详情截图。 |
| 10 | 2026-12-30 | 注册家庭列表新增 Agent API 和 LLM 状态，更新概览与展开截图。 |
| 11 | 2026-12-30 | 注册家庭展开后显示孩子的等级与累计星星，更新详情截图和统计说明。 |
| 12 | 2026-12-30 | 新增当日同阶段扣星限制和达到日上限后的星星保护，更新规则说明。 |
| 13 | 2026-12-30 | 学习主页刷新时恢复当前标签页选中的孩子，按登录家庭核对档案。 |
| 14 | 2026-12-30 | 在家庭后台、平台后台与学习主页家长弹窗的指标旁新增圆形 `!` 含义与算法说明弹层。 |
