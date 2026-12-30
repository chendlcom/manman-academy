[English](README.md) | **简体中文**

# 慢慢学院（Manman Academy）

> **不着急，慢慢来，把世界真的弄懂。**
>
> 我们不在乎孩子考多少分，而在乎孩子真的学习并理解了什么。在 AI 时代，真正稀缺的是独立思想、愿意追问到底的钻研精神，以及具备活力的生活态度。

慢慢学院是一个永久免费、无广告、家庭数据严格隔离的互动陪学 Web 应用，专为 iPad、安卓/鸿蒙平板与桌面浏览器优化。

**在线访问地址：[https://mma.devinchen.cc/](https://mma.devinchen.cc/)**（注册家庭账号后直达孩子学习主页；支持「添加到主屏幕」无地址栏全屏使用）

## 核心亮点

- **中文学习支持**：52 个易倒笔高频汉字笔顺动画、描红纠倒笔与 A4 描红小抄打印（`/api/edu/print-sheet`）；16 组前后鼻音（`an/ang`、`en/eng`、`in/ing`）听辨训练与舌位示意；S1 亲子双语感官认知卡。
- **数学、英语与 AI 启蒙**：十格盒凑十法/破十法、两步方向参照训练、钟表与人民币、英语听辨、AI 启蒙与巩固小游戏。
- **多语言界面（中文 / English）**：首页、学习主页、家庭后台、平台后台、后台入口与指标说明 `!` 弹层均支持一键切换，默认中文、可选英文，跨页记住偏好。
- **正向成长与护眼节奏**：Lv.1–Lv.20 跨阶段累计星星、分阶段日上限（S1:6 / S2:15 / S3+:30）、当日同阶段扣星保护、基于真实时间差的陪学时长估算与护眼倒计时。

## 界面预览

以下画面来自本地演示环境，家庭、孩子与练习记录均为虚构数据。

### 孩子学习主页

在左上角解锁并切换孩子后，刷新当前标签页会回到这个孩子的学习主页，不同标签页互不影响。监护人模拟与解锁状态不会保留。

![S3 学习主页，显示成长等级、累计星星、护眼倒计时和五个主题岛](.github/screenshots/play-student.png)

### 家庭管理后台

「家庭与孩子」把每个孩子的阶段、等级和近 7 天练习放在一张卡片里。各主要指标旁设有圆形 `!` 说明图标，悬停或点击即可查看含义与算法。

![家庭与孩子，两个孩子分别使用 S3 和 S2](.github/screenshots/family-admin.png)

<details>
<summary>查看「过程与 AI 辅导」的每日趋势与星级保护说明</summary>

按孩子切换近 7、14 或 30 天，比较练习量、陪学时长和独立完成率。点趋势图上的日期查看当天明细。

![近 14 天成长数据和每日趋势](.github/screenshots/family-analytics.png)

在「过程与 AI 辅导」点击「规则说明」，或从「关于」页底部打开，查看每日上限、同阶段扣星保护与 20 级成长阶梯。

![家长端的获星规则、扣星保护与成长阶梯](.github/screenshots/family-level-rules.png)

</details>

### 平台管理后台

「家庭概览」显示全站汇总、Agent API 与 LLM 状态。点击行首三角或家庭所在行即可在下方展开孩子统计，支持同时展开多户对照。

![注册家庭列表中的 Agent API、LLM 与家庭状态](.github/screenshots/platform-admin.png)

<details>
<summary>查看家庭详情与公共课程管理</summary>

![注册家庭行内展开，对照孩子的等级、星星和练习统计](.github/screenshots/platform-detail.png)

在「公共课程」选择阶段，展开主题查看所属关卡。阶段维护和条目库各有独立入口。

![筛选 S3 后展开英语岛，查看关卡](.github/screenshots/platform-cms.png)

</details>

更多操作见[平台管理后台使用说明](docs/PLATFORM_ADMIN.zh-CN.md)。

## 目录结构

```text
manman-academy/
├── frontend/
│   ├── landing/       # 未登录首页：产品介绍与家长注册/登录（/、/home 与 /about）
│   ├── play/          # 孩子学习主页（S1 玩具箱与 S2/S3 群岛）
│   ├── family/        # 家庭管理后台（/family）
│   ├── platform/      # 平台管理后台（/platform）
│   ├── admin/         # 后台入口选择页（/admin）
│   └── assets/        # 自托管 art/、audio/（311 条 MP3）、vendor/、i18n.*、metric-help.*
├── backend/
│   ├── src/           # 统一 TypeScript + Hono 后端（Cloudflare Workers + Node 22）
│   ├── migrations/    # D1 / SQLite 建表与课程种子 SQL
│   └── tests/         # 单元测试（api.test.ts）
├── ops/
│   ├── DEPLOY.md      # 第一期零费用 Cloudflare 部署方案（英文 / DEPLOY.zh-CN.md 中文）
│   ├── scripts/       # cf_init_d1.sh, run_local.sh, backup_db.sh, restore_db.sh, build_assets.py
│   └── deploy/        # Wrangler、Docker、Nginx、systemd 与 launchd 模板
└── docs/
    ├── PLATFORM_ADMIN.md / PLATFORM_ADMIN.zh-CN.md
    └── LEVEL_SYSTEM.md / LEVEL_SYSTEM.zh-CN.md
```

## 核心路由

| 序号 | 路径 | 访问状态 | 页面内容 |
| --- | --- | --- | --- |
| 1 | `/` | 未登录 | 慢慢学院介绍页 + 注册（含 S1–S3 阶段选择）/ 登录 |
| 2 | `/` | 已登录 | 直接进入孩子学习主页（iPad 添加到主屏幕后全屏秒进） |
| 3 | `/home`（兼容 `/about`） | 任意 | 始终展示介绍页，便于随时查看或分享 |
| 4 | `/family` | 已登录 | 家庭与孩子、阶段与主题、过程与 AI 辅导、留言反馈、关于 |
| 5 | `/platform` | 管理员 | 家庭概览、公共课程、留言中心、系统设置 |
| 6 | `/api/edu/health` | 公开 | 服务健康检查（含音频数量与运行模式） |

## 产品与机制文档

- [平台管理后台使用说明](docs/PLATFORM_ADMIN.zh-CN.md)：家庭详情、公共课程、留言、系统设置与审计。
- [等级与获星机制说明（Lv.1–Lv.20）](docs/LEVEL_SYSTEM.zh-CN.md)：累计星星、防重复刷分、分阶段日上限、历史星星与跨阶段保护、陪学时长估算口径。

## 本地启动与测试

需要 Node.js 22+（内置 `node:sqlite`，零原生编译依赖）。

```bash
npm install
./ops/scripts/run_local.sh    # 本机 Node 服务：http://127.0.0.1:8788

# 本地模拟 Cloudflare Workers + D1
npm run cf:init:local
npm run dev:cf

# 类型检查与单元测试
npm run typecheck
npm test
```

## 运维与部署

见 [ops/DEPLOY.zh-CN.md](ops/DEPLOY.zh-CN.md)。`npm run cf:deploy` 按顺序部署内部 API Worker（`manman-academy-api`）与入口 Worker（`manman-academy`）。

## 关于作者

**德文陈（Devin Chen）**——创业者、内容创作者、AI 研究者、慢慢学院发起人。

2007 年进入软件行业，曾先后在**阿里巴巴（资深开发）**、**华为（技术专家）**长期从事软件架构与工程效率实践。2025 年离开大厂后投入创业、内容创作与 AI 研究，发起健康商品严选平台「汤姆店」，并结合家庭陪学实践持续打磨免费的「慢慢学院」。

- 个人主页：[https://devinchen.cc/](https://devinchen.cc/)
- 在线版：[https://mma.devinchen.cc/](https://mma.devinchen.cc/)

## 变更记录

| 序号 | 日期 | 变更说明 |
| --- | --- | --- |
| 1 | 2026-12-28 | 初始化慢慢学院独立代码库（前端 / 后端 / 运维三分结构），新增纯介绍页与零费用 Cloudflare 部署方案。 |
| 2 | 2026-12-29 | 后端统一迁移为 TypeScript + Hono（双 Worker + D1 与 Node 22 `node:sqlite`），上线 `https://mma.devinchen.cc/`。 |
| 3 | 2026-12-30 | 完成家庭与平台后台分层改版（含行内展开、Agent API/LLM 状态）、Lv.1–Lv.20 星星保护规则、按标签页记住孩子及 `!` 指标说明弹层。 |
| 4 | 2026-12-30 | 三端与首页支持中英文切换（默认中文，英文突出中文学习支持），默认 README 改为英文并配 `README.zh-CN.md`，精简变更记录。 |
