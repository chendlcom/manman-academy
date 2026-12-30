**English** | [简体中文](DEPLOY.zh-CN.md)

# Manman Academy · Deployment Guide (Phase 1: Zero-Cost Cloudflare)

## 1. Phase-1 Target Architecture ($0/mo, Cloudflare Free Tier)

| # | Component | Cloudflare Service | Free Tier Allowance (2026 public limits) | Purpose |
| --- | --- | --- | --- | --- |
| 1 | Frontend | **Workers Static Assets** (or Pages) | Unlimited static bandwidth | Serves `landing`, `play`, `family`, `platform`, and `admin` from `frontend/` |
| 2 | Backend API | **Cloudflare Workers** | 100k requests / day | Entry Worker serves pages/assets; internal API Worker handles `/api/*` sharing the same D1 |
| 3 | Database | **Cloudflare D1** | 5M rows read/day, 100k rows written/day, 500 MB/DB, 5 GB total | Managed SQLite compatible with local `node:sqlite` |
| 4 | Audio & Art | **Cloudflare R2** (or bundled in Static Assets) | 10 GB storage/mo, **$0 egress** | Hosts `frontend/assets/audio/` (311 MP3s, ~11 MB) and `art/` |

> [!IMPORTANT]
> **Cloudflare Workers Ready**: The unified **TypeScript + Hono** backend runs identically on Cloudflare Workers + D1 and Node 22 + `node:sqlite`. All ~405 static files (~12 MB) ship via Workers `[assets]` with unlimited free bandwidth — **no R2 bucket needed in Phase 1**. Worker upload size is ~`705 KiB / gzip 133 KiB`.
> Password hashing uses PBKDF2-HMAC-SHA256 with **`100,000` iterations** (matching Cloudflare WebCrypto limits).

## 2. Cloudflare Deployment Checklist

### 1. Bind a Custom Domain (Required for Mainland China)
- Do **not** share raw `*.workers.dev` or `*.pages.dev` URLs with users in mainland China, as default domains are frequently blocked or polluted.
- Host DNS on Cloudflare and bind a Custom Domain (TLS certificates renew automatically).

### 2. Initialize D1 & Deploy Both Workers
Three D1 migrations live in `backend/migrations/`:
- `0001_init_schema.sql`: **23 tables** + **28 indexes** (covering `family_id`, `learner_id`, `agent_token_hash`, and `cms_*` to avoid full scans).
- `0002_seed_curriculum.sql`: Public curriculum seed (`cms_stages`, `cms_islands`, `cms_nodes`, `cms_items`, `site_settings`, `schema_meta`) with **zero private family/child data**.
- `0003_strict_stage_content_isolation.sql`: Aligns stage ownership for existing curriculum while keeping families and practice history intact.

The [entry config](deploy/wrangler.toml.example) binds the custom domain and static assets, choosing landing vs. play home per session. The [internal API config](deploy/wrangler.api.toml.example) disables `workers.dev` and preview URLs and is called strictly via Service Binding. Deploy the internal API Worker first, then the entry Worker. If renamed, update `services.service` in the entry config to match.

For a fresh environment, run steps 1–4 below. On an existing setup, keep your real Wrangler configs, confirm both reference the same `database_id`, and run step 4 directly.

```bash
# 1. Copy templates & create D1 database (paste database_id into both configs)
cp ops/deploy/wrangler.toml.example wrangler.toml
cp ops/deploy/wrangler.api.toml.example wrangler.api.toml
npx wrangler login
npx wrangler d1 create manman-academy-db

# 2. Local simulation (optional)
npm run cf:init:local
npm run dev:cf

# 3. Initialize remote D1 (idempotent; verifies tables, indexes, seeds & empty families)
npm run cf:init:remote

# 4. Dry-run & deploy to Cloudflare ($0 cost)
npm run cf:dry-run
npm run cf:deploy
```

### 3. Routing Verification & Rollback

Set `MANMAN_API_MODE` on the entry Worker to `bootstrap` (GET bootstrap only), `all` (all APIs), or `off` (single-worker fallback). Apply changes with `npx wrangler deploy -c wrangler.toml --keep-vars` (no data migration required). To roll back, run `npx wrangler rollback <previous-version-id> -c wrangler.toml` and sync local config.

The internal API Worker sets `placement.region = "aws:ap-northeast-2"` to sit close to the Seoul D1 primary. Inspect `cf-placement` with `curl -sS -D - -o /dev/null https://mma.devinchen.cc/api/edu/health`. Always verify sign-in, child switching, and reloading after a practice attempt separately. Failed writes surface an unconfirmed-save prompt rather than retrying blindly.

For Platform Admin checks, see [Platform Admin Guide](../docs/PLATFORM_ADMIN.md). Verify the entry Worker serves `/admin.css`, `/family.css`, `/platform.css`, `/platform.js`, `/assets/i18n.css`, and `/assets/i18n.js`. Recent 7-day analytics are computed by the internal API with zero schema changes required for UI/metric updates.

### 4. Free-Tier Operational Notes
- **Daily quota resets**: Hitting 5M row reads or 100k row writes returns errors until **UTC 00:00 (08:00 Asia/Shanghai)**.
- **Keep indexes covered**: D1 bills by **rows scanned**, not rows returned. Every `family_id`, `learner_id`, and `created_at` query must hit an index.
- **Auth safety**: Keep `MANMAN_ALLOW_UNCLAIMED_DEFAULT=0` so unauthenticated calls to protected endpoints return `401` while health checks and public settings stay anonymous.

### 5. Mainland China Latency Note
- Cloudflare Free tier has no mainland China PoPs (those require Enterprise + ICP filing). Most regions work daily, though evening audio loads may vary.
- Serve audio with long-lived caching (`Cache-Control: public, max-age=604800`) to cut repeat cross-border fetches.

## 3. Phase-2 Upgrade Paths

| # | Trigger | Upgrade Path | Estimated Cost |
| --- | --- | --- | --- |
| 1 | Exceeding Free-tier daily requests or D1 limits | Upgrade to **Workers Paid** (25B D1 reads/mo, 50M writes/mo, 10 GB DB, 30-day Time Travel, $0 egress) | **$5/mo** |
| 2 | Need standard PostgreSQL / MySQL | Use built-in **Hyperdrive** pooling/caching against Neon or external DB | **$5/mo** + external DB usage (Neon free tier available) |
| 3 | Mainland peak-hour latency matters | Reuse `Dockerfile`, `docker-compose.yml`, `nginx.conf.example`, and `systemd` templates in [ops/deploy/](deploy/) on a domestic VPS + ICP filing | ~$14–$21/yr |

## Alternative: Local & Self-Hosted Templates
`ops/deploy/` retains Docker, Nginx, systemd, and macOS launchd templates, plus `ops/scripts/` utilities (`run_local.sh`, `backup_db.sh`, `restore_db.sh`) for local runs and online SQLite backups.

## Changelog

| # | Date | Summary |
| --- | --- | --- |
| 1 | 2026-12-29 | Migrated to unified TypeScript + Hono backend and dual Cloudflare Workers + D1 architecture with 3 migrations and deploy scripts. |
| 2 | 2026-12-30 | Added bilingual asset checks, Platform Admin CSS dependencies, and paired English/Chinese deployment docs. |
