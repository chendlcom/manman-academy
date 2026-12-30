**English** | [简体中文](PLATFORM_ADMIN.zh-CN.md)

# Platform Admin Guide

Sign in at `/platform` with a dedicated platform admin account. On first launch (when no admin exists yet), the page displays an initial setup form. Parents use `/family` to manage their own household.

## Finding Families & Children

In **Families**, search by family name, family ID, email, or phone number, or filter by status. Top summary cards always show platform-wide totals; the count next to the table title reflects the active filter (up to 20 families per page). On short windows, tap **Overview** to open the summary cards.

The registry displays each family's **Agent API** and **LLM** readiness directly in the first layer (stacked beneath the family name on narrow screens). Account status is shown separately under **Status**; disabling a family preserves its settings.

- **Agent API**: **Enabled** when toggled on with an active token; **Needs token** when toggled on without a token yet; **Disabled** when switched off; **Not set** when no integration record exists.
- **LLM**: No separate toggle. **Configured** when both base URL and model name are filled; **Incomplete** when only one is filled; **Not set** when both are empty. The table never calls external endpoints and never exposes URLs, model names, tokens, or API keys.

Click the leading ▶ triangle or anywhere on a family row to expand **Children & Roles** inline and inspect every child's level, stars, and practice stats. Click again to collapse; multiple families can be expanded simultaneously for side-by-side comparison. Click any role row to inspect active days, correct answers, independent completions, activity events, and look/buddy preferences. Expanding or collapsing never resets filters or pagination.

![Inline expanded family row showing child levels, stars, and learning stats](../.github/screenshots/en/platform-detail.png)

| # | Metric | Definition & Scope |
| --- | --- | --- |
| 1 | Active Roles | Non-archived children and guardian profiles (recent login not required). Archived profiles remain visible inside details. |
| 2 | Total Practice | All practice attempts submitted, including repeats and wrong taps. Stars follow the [Level & Star Rules](LEVEL_SYSTEM.md). |
| 3 | 7d | Last 7 Asia/Shanghai calendar days (including today), matching the Family Admin child cards. |
| 4 | Accuracy, Indep. | Cumulative correct attempts and independent completions divided by total attempts. Displays `—` when no attempts exist. Note: Family Admin child cards measure independence over the last 7 days. |
| 5 | Last Active | Later timestamp of last attempt or last activity event. Registry **Last Login** is tracked separately. |
| 6 | Level & Stars | Matches the child Play Home top-left pill and Family Admin. Computed from cross-day, cross-stage earned stars minus eligible deductions. Zero stars displays `Lv.1 · ⭐ 0`; guardians display `—`. |

Every key metric includes a circled `!` icon (hover or tap) explaining its meaning, formula, and caveats — matching Family Admin and the Play Home Parent Guide.

Per the [Level & Star Rules](LEVEL_SYSTEM.md), repeating the same correct item on the same day earns at most 1 star. Wrong taps only deduct stars earned on that same day in that item's stage. Once a stage hits its daily cap, further practice still counts toward attempts and accuracy while leaving the star balance unchanged.

**Family Profile & Contact** stays collapsed by default; expand it to enable or disable a family. Platform Admin APIs return full email and phone values, so screenshots and demos should always use fictional data. Disabling a family immediately revokes its active sessions while keeping history intact; re-enabling requires signing in again.

## Managing Shared Curriculum

1. In **Islands & Lessons**, choose an age stage and click any island to expand its lessons. Islands can span multiple stages; filtering by a stage lists only islands and lessons assigned to that stage. Select **All stages** to locate unassigned items.
2. Click **Edit** on an island to manage assignments. Expand an island to add or edit lessons (verify parent island, stages, module, and item key). Deleting an island removes all lessons under it, including lessons hidden by the current stage filter.
3. Use **Age Stages** to manage codes, names, UI mode (`toybox` / `islands`), and eye-break timers. Use **Items** to search content by module, title, or key. Existing identifiers are locked; create a new ID when adding content.
4. **Pack** supports exporting JSON or importing via file upload / pasted JSON. Packs include islands, lessons, and items (age stages are maintained separately). Matching IDs are updated in place — export a backup before importing.

![Platform Admin Curriculum view filtered to S3](../.github/screenshots/en/platform-cms.png)

## Feedback & System Settings

- Click **View inbox →** to jump straight to open messages. Open a thread to reply or mark it resolved. After replying, check **Outbox** to review delivery, skipped, or failed statuses for the latest 60 email notifications.
- **Site & Integrations** groups registration, site profile, voluntary support, email alerts, and platform Agent API settings. Each group saves independently; leaving the SMTP password blank preserves the stored value.
- Newly generated token values are displayed once inside the drawer and cleared on close. Rotating or clearing a token immediately invalidates the old one. Switch to **Audit Log** to inspect the latest 50 admin actions.

## Post-Change UI Checklist

Use fictional households inside an isolated local database and click through every affected screen. Check desktop and narrow viewports for filtering, inline expansion, drawers, save, cancel, and confirmation dialogs. Recapture affected screenshots, update [README](../README.md) and related docs, and double-check image paths, labels, numbers, and privacy. Store screenshots in [`.github/screenshots/en/`](../.github/screenshots/en/) with zero real emails, sessions, or secrets.

## Changelog

| # | Date | Summary |
| --- | --- | --- |
| 1 | 2026-12-30 | Documented Families (inline expansion, level/stars, Agent API/LLM status), Curriculum CMS, Feedback, Settings, and Audit Log. |
| 2 | 2026-12-30 | Added star-protection rules note, `!` metric help popovers, bilingual UI support, and paired English/Chinese docs. |
