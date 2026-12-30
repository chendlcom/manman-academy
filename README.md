**English** | [简体中文](README.zh-CN.md)

# Manman Academy

> **Slow down, take your time, and truly understand the world.**
>
> We care less about test scores and more about what children truly learn and understand. In the AI era, what lasts is independent thinking, curiosity to keep asking why, and an energetic love for life.

Manman Academy is a permanently free, ad-free, strictly family-isolated interactive co-learning web app designed for iPad, Android/HarmonyOS tablets, and desktop browsers.

**Live App: [https://mma.devinchen.cc/](https://mma.devinchen.cc/?lang=en)** (sign up to jump straight into your child's play home; add to Home Screen for full-screen use).

## Highlights

- **Chinese (Mandarin) Learning Support**:
  - **52 high-frequency Hanzi characters** with animated stroke-order demos, outline tracing, freehand checks that catch reversed strokes, and printable A4 tracing worksheets (`/api/edu/print-sheet`).
  - **16 Mandarin Pinyin ear-training pairs** focused on commonly confused front/back nasal endings (`an/ang`, `en/eng`, `in/ing`) with visual tongue-position guides.
  - **Bilingual S1 sensory cards** for ages 1.5–3 (sounds, colors, shapes, habits, and Chinese-English nursery rhymes).
- **Math, English & AI Literacy**: Make-10 & Break-10 ten-frames, Direction & Position (anchor-first two-step reasoning), clocks & coins, English listening, AI thinking basics, and reinforcement mini-games.
- **Bilingual UI (中文 / EN)**: All ends — Landing (`/` / `/home`), Play Home (`/play`), Family Admin (`/family`), Platform Admin (`/platform`), Admin Portal (`/admin`), and metric help (`!`) popovers — default to Chinese and switch cleanly to English with persistent `localStorage` state.
- **Thoughtful Progression & Eye Care**: Cross-stage cumulative stars (`Lv.1–Lv.20`), daily per-stage gain caps (`S1: 6 / S2: 15 / S3+: 30`), same-day/same-stage wrong-answer deduction limits that protect prior progress, real-timestamp study time estimates, and built-in eye-break timers.

## Preview

All screenshots below come from an isolated local demo environment with fictional family and learner data.

### Child Play Home

Unlocking the top-left switcher remembers the selected child per browser tab across refreshes without modifying the family default. Guardian preview mode and unlock state never persist after refresh.

![S3 Play Home showing level ring, cumulative stars, eye-break timer, and five islands](.github/screenshots/en/play-student.png)

### Family Admin

**Family & Kids** puts each child's stage, level, and 7-day rhythm on one card. Every key metric includes a circled `!` button (hover or tap) explaining its meaning, formula, and caveats.

![Family & Kids dashboard with S3 and S2 child cards](.github/screenshots/en/family-admin.png)

<details>
<summary>View Progress & AI Coaching trends and star-protection rules</summary>

Switch between 7, 14, or 30 days per child to compare attempts, estimated study time, and independence rate. Tap any date bar or point to inspect daily details.

![14-day growth analytics and daily trend chart](.github/screenshots/en/family-analytics.png)

Open **Star Rules** inside **Progress & AI** or **About** to review daily caps, same-day deduction limits, and the 20-level progression ladder.

![Parent view of star earning rules, protection caps, and level ladder](.github/screenshots/en/family-level-rules.png)

</details>

### Platform Admin

**Families** displays platform totals, registry filters, and first-level **Agent API** and **LLM** status indicators. Click the row triangle to expand inline and compare each child's level, stars, and practice stats across multiple families.

![Platform Admin registry showing Agent API, LLM, and family status](.github/screenshots/en/platform-admin.png)

<details>
<summary>View inline family details and shared curriculum management</summary>

![Inline expanded family row showing child levels, stars, and learning stats](.github/screenshots/en/platform-detail.png)

Filter **Curriculum** by age stage and expand islands to inspect or edit lessons, stages, and items.

![Platform Admin Curriculum view filtered to S3](.github/screenshots/en/platform-cms.png)

</details>

See [docs/PLATFORM_ADMIN.md](docs/PLATFORM_ADMIN.md) for detailed operations and metric definitions.

## Project Structure

```text
manman-academy/
├── frontend/
│   ├── landing/       # Public intro & sign-in/sign-up page (/, /home, /about)
│   ├── play/          # Child Play Home (S1 toybox + S2/S3 interactive islands)
│   ├── family/        # Family Admin (/family)
│   ├── platform/      # Platform Admin (/platform)
│   ├── admin/         # Admin Portal selector (/admin)
│   └── assets/        # Self-hosted art/, audio/ (311 MP3s), vendor/, i18n.*, metric-help.*
├── backend/
│   ├── src/           # Unified TypeScript + Hono backend (Cloudflare Workers + Node 22)
│   ├── migrations/    # D1 / SQLite schema and curriculum seed SQL
│   └── tests/         # Unit & API tests (api.test.ts)
├── ops/
│   ├── DEPLOY.md      # Zero-cost Cloudflare deployment guide (DEPLOY.zh-CN.md in Chinese)
│   ├── scripts/       # cf_init_d1.sh, run_local.sh, backup_db.sh, restore_db.sh, build_assets.py
│   └── deploy/        # Wrangler, Docker, Nginx, systemd & launchd templates
└── docs/
    ├── PLATFORM_ADMIN.md / PLATFORM_ADMIN.zh-CN.md
    └── LEVEL_SYSTEM.md / LEVEL_SYSTEM.zh-CN.md
```

## Core Routes

| # | Route | Access | Purpose |
| --- | --- | --- | --- |
| 1 | `/` | Guest | Public landing page with registration (S1–S3 stage picker) & sign-in |
| 2 | `/` | Signed in | Direct child Play Home (ideal for iPad Home Screen) |
| 3 | `/home` (`/about`) | Any | Always shows the landing/intro page |
| 4 | `/family` | Signed in | Family & Kids, Stages & Themes, Progress & AI, Feedback, About |
| 5 | `/platform` | Admin | Families overview, Curriculum CMS, Feedback & Outbox, Settings |
| 6 | `/api/edu/health` | Public | Health check including audio clip count and runtime mode |

## Documentation

- [Platform Admin Guide](docs/PLATFORM_ADMIN.md) — family lookup, curriculum CMS, feedback/email, settings, and audit logs.
- [Level & Star System (Lv.1–Lv.20)](docs/LEVEL_SYSTEM.md) — daily caps (`S1: 6 / S2: 15 / S3+: 30`), same-day/same-stage star protection, estimated study minutes, and the 20-level ladder.

## Local Development & Tests

Requires Node.js 22+ (built-in `node:sqlite`, zero native build step).

```bash
npm install
./ops/scripts/run_local.sh    # Local Node server at http://127.0.0.1:8788

# Local Cloudflare Workers + D1 simulation
npm run cf:init:local
npm run dev:cf

# Typecheck and automated tests
npm run typecheck
npm test
```

## Deployment

See [ops/DEPLOY.md](ops/DEPLOY.md) for the dual-Worker Cloudflare deployment (`manman-academy-api` + `manman-academy` with D1 and Static Assets). Run `npm run cf:deploy` to deploy both workers in order.

## About the Author

**Devin Chen** — Entrepreneur, creator, AI researcher, and initiator of Manman Academy.

In the software industry since 2007, previously at **Alibaba (Senior Engineer)** and **Huawei (Technical Expert)** working on software architecture and engineering efficiency. Since 2025, building real-world ventures (including **TomMall**) and refining the free, open-source Manman Academy alongside his own two kids.

- Website: [https://devinchen.cc/](https://devinchen.cc/)
- Live App: [https://mma.devinchen.cc/](https://mma.devinchen.cc/?lang=en)

## Changelog

| # | Date | Summary |
| --- | --- | --- |
| 1 | 2026-12-28 | Initialized standalone repository (`frontend/`, `backend/`, `ops/`) with landing page and zero-cost Cloudflare deployment docs. |
| 2 | 2026-12-29 | Migrated backend to unified TypeScript + Hono (dual Workers + D1 and Node 22 `node:sqlite`), launched `https://mma.devinchen.cc/`. |
| 3 | 2026-12-30 | Redesign of Family & Platform Admin consoles with inline expansion, Agent API/LLM status, Lv.1–Lv.20 star protection rules, per-tab child resume, and `!` metric help popovers. |
| 4 | 2026-12-30 | Added bilingual (Chinese/English) switching across all ends with Chinese-learning highlights, switched default README to English with `README.zh-CN.md`, and streamlined changelogs. |
