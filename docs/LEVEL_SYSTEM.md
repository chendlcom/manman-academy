**English** | [简体中文](LEVEL_SYSTEM.zh-CN.md)

# Level & Star System (Lv.1–Lv.20)

This document defines the shared **cumulative stars, anti-spam caps, wrong-tap deductions, estimated study time formula, and Lv.1–Lv.20 progression ladder** used across Play Home (`/play`), Family Admin (`/family`), and Platform Admin (`/platform`). The single sources of truth are [progression.ts](../backend/src/lib/progression.ts) and [learning.ts](../backend/src/services/learning.ts).

---

## 1. Design Principles

1. **Long-term, cross-stage accumulation**: Stars and levels carry across days and age stages so children see continuous progress from `S1` through `S5`.
2. **Prevent empty grinding**: Rapidly tapping the same card or item never farms infinite stars, and gentle daily caps stop low-age sound cards from turning into a level-grinding loop.
3. **Encourage thoughtful answers without punishing past effort**: Wrong taps only deduct stars earned on that same day within that item's stage. Prior days, other stages, and capped balances stay protected.
4. **No anxiety or leaderboards**: No cross-family rankings, no harsh red-cross popups, and stars keep accumulating indefinitely past `Lv.20`.

---

## 2. Earning, Deductions & Anti-Spam Rules

All star balances are replayed live from the `attempts` ledger (**zero separate balance tables**), guaranteeing complete consistency across all three ends whenever rules change or a child's history is reset.

### Base Settlement Rules

| # | Scenario | Star Change | Details & Boundary |
| --- | --- | --- | --- |
| 1 | First correct try on an item today | `+1 ⭐` | Counts toward that item's stage daily cap; reviewing the same item tomorrow earns `+1 ⭐` again |
| 2 | Repeating the same correct item today | `0 ⭐` | Keeps audio, animation, and practice log (`duplicate_today`) |
| 3 | Continuing after the stage hits its daily cap | `0 ⭐` | Gains and deductions both freeze for that stage today; attempts still count (`daily_cap`) |
| 4 | Wrong tap before the stage hits its daily cap | `-1 ⭐` or `0 ⭐` | Deducts only from today's remaining stars in that stage (`wrong_penalty`); skips if 0 (`wrong_at_zero`) |
| 5 | Item hits daily wrong-tap cap | `0 ⭐` | At most `2 ⭐` deducted per item per day (`MAX_WRONG_PENALTY_PER_ITEM_DAY = 2`, `wrong_item_cap`) |
| 6 | Mini-game summary row (`game:<nodeId>`) | `0 ⭐` | Records round outcome and node stars without double-counting (`game:<nodeId>:<key>` rounds settle individually) |

**How stars are protected:** Settlement runs independently per `Asia/Shanghai` calendar day and item stage. The engine tracks both *gross stars earned today* (which controls the daily cap) and *remaining stars today* (which controls allowable deductions). Deductions never reopen daily cap room, and switching stages never resets daily limits.

Example: A child earned `8 ⭐` in `S3` yesterday and `5 ⭐` in `S2` today. Missing the very first `S3` question today keeps the total at `13 ⭐`. Later today, the child earns `30 ⭐` in `S3` (gross cap reached) with `4 ⭐` deducted along the way — `26 ⭐` remains from `S3` today. Further `S3` practice today keeps the total steady at `39 ⭐`, while other stages settle independently.

### Daily Gain Caps by Stage

| # | Code | Stage | Daily Cap | Wrong-Tap Deduction | Rationale |
| --- | --- | --- | ---: | --- | --- |
| 1 | `S1` | Sprout Sensory (Sound Toybox) | `6 ⭐` | Never | Free sensory exploration has no right/wrong concept |
| 2 | `S2` | Wonder Preschool | `15 ⭐` | Interactive items | Covers ~15 min of gentle play without fatigue |
| 3 | `S3` | Foundation Quest | `30 ⭐` | Quiz / game items | Supports multi-subject learning while curbing spam |
| 4 | `S4` | Explorer Camp | `30 ⭐` | Quiz / game items | Matches S3 daily health cap |
| 5 | `S5` | Teen Discovery | `30 ⭐` | Quiz / game items | Matches S3 daily health cap |

### Rules by Learning Module

All rows below respect same-day deduplication, per-item deduction caps, and the three protection rules above.

| # | Module | Behavior | Notes |
| --- | --- | --- | --- |
| 1 | `rongbao` (S1 Sound Toybox) | Gain only (`S1` cap `6 ⭐`), never deducts | Repeated taps still play full sound & bounce |
| 2 | `hanzi` (Hanzi Stroke-Order) | `+1 ⭐` on independent finish; never deducts | Positive encouragement for early writing |
| 3 | `english` (English Listening) | `+1 ⭐` right, `-1 ⭐` wrong | Re-tapping a disabled wrong choice does not deduct again |
| 4 | `pinyin` (Pinyin Ear Training) | `+1 ⭐` right, `-1 ⭐` wrong | Max `-2 ⭐` per item per day |
| 5 | `math` / `break10` (Make-10 / Break-10) | `+1 ⭐` right, `-1 ⭐` wrong | Max `-2 ⭐` per item per day |
| 6 | `direction` (Direction & Position) | `+1 ⭐` finish; wrong anchor, target, or button `-1 ⭐` | Max `-2 ⭐` per item per day |
| 7 | `custom` / `ai` (Life / Listening / AI) | `+1 ⭐` right, `-1 ⭐` wrong | Re-tapping a disabled wrong choice does not deduct again |
| 8 | `game` (Games Island rounds) | `+1 ⭐` first right round, `-1 ⭐` wrong round | Summary row (no colon suffix) never double-counts |

---

## 3. Estimated Study Time Formula

To keep rapid tapping from inflating a few minutes into half an hour, `estimateMinutes()` in [learning.ts](../backend/src/services/learning.ts) uses **adjacent real timestamp gaps**:

- Sort records ascending by `created_at` inside the day or window.
- First record or any gap `> 90 s` starts a new segment (`5 s` for `S1`; `min(45, max(4, response_ms/1000 || 12))` s for others).
- Same-second taps (`gap ≤ 0 s`) count `0.5 s` each.
- Normal continuous play (`0 < gap ≤ 90 s`) adds actual elapsed wall-clock seconds.
- Synthetic rows missing timestamps fall back to bounded defaults (`4 s` for `S1`; `2–60 s` otherwise).

---

## 4. Lv.1–Lv.20 Progression Ladder

The ladder spans **4 phases × 5 levels = 20 levels**. Early levels arrive quickly (`Lv.1 → Lv.2` takes `10 ⭐`, typically day 1–2), then spacing widens smoothly (`+10` → `+500`). `Lv.20` (`2,970 ⭐`) marks the top tier; stars continue accumulating permanently afterward.

| # | Level | Phase | Title | Total ⭐ | Step ⭐ | Typical Pace (~10–15 ⭐/day) |
| --- | --- | --- | --- | ---: | ---: | --- |
| 1 | Lv.1 | Sprout Launch | 🌱 Little Sprout | 0 | — | Starting out |
| 2 | Lv.2 | Sprout Launch | ✨ Bright Spark | 10 | +10 | Day 1–2 |
| 3 | Lv.3 | Sprout Launch | 🐣 Tiny Explorer | 25 | +15 | Day 2–3 |
| 4 | Lv.4 | Sprout Launch | 🎈 Star Catcher | 45 | +20 | Day 4–5 |
| 5 | Lv.5 | Sprout Launch | 🧭 Island Guide | 75 | +30 | ~Week 1 |
| 6 | Lv.6 | Island Voyage | ⛵ Wind Captain | 115 | +40 | ~Week 1.5 |
| 7 | Lv.7 | Island Voyage | 🗺️ Treasure Scout | 165 | +50 | ~Week 2–2.5 |
| 8 | Lv.8 | Island Voyage | 🦉 Wise Owl | 225 | +60 | ~Week 3 |
| 9 | Lv.9 | Island Voyage | 🔭 Star Observer | 300 | +75 | ~1 month |
| 10 | Lv.10 | Island Voyage | 🌟 Archipelago Star | 390 | +90 | ~1.2 months |
| 11 | Lv.11 | Wisdom Odyssey | 🚀 Wisdom Pilot | 500 | +110 | ~1.5–2 months |
| 12 | Lv.12 | Wisdom Odyssey | 🧩 Logic Maker | 630 | +130 | ~2 months |
| 13 | Lv.13 | Wisdom Odyssey | 📚 Young Scholar | 780 | +150 | ~2.5 months |
| 14 | Lv.14 | Wisdom Odyssey | 🏆 Curious Pioneer | 960 | +180 | ~3 months |
| 15 | Lv.15 | Wisdom Odyssey | 👑 Grand Adventurer | 1,170 | +210 | ~3.5–4 months |
| 16 | Lv.16 | Starfield Dreams | 🌙 Moonlight Sailor | 1,420 | +250 | ~4.5 months |
| 17 | Lv.17 | Starfield Dreams | ☄️ Star Dreamer | 1,720 | +300 | ~5.5 months |
| 18 | Lv.18 | Starfield Dreams | 🪐 Astral Voyager | 2,070 | +350 | ~6 months |
| 19 | Lv.19 | Starfield Dreams | 🌌 Cosmos Finder | 2,470 | +400 | ~7–8 months |
| 20 | Lv.20 | Starfield Dreams | 🌈 Galaxy Builder | 2,970 | +500 | ~9–12 months (Top tier) |

---

## 5. UI Presentation Across All Ends

1. **Child Play Home (`/play`) top-left pill**:
   - **`[ (L1) ⭐ N ]`**: Progress ring and level badge combined; right side shows cross-stage effective total stars. Gold `+1` floats up on gain; coral `-1` floats down on deduction.
   - **`[ 👀 Xm left ]`**: Real wall-clock eye-break countdown, independent from estimated study time.
   - Tapping the level pill opens **My Badges** with total stars, today's `+E / -D`, study minutes, core rules, `S1–S5` stage totals, and the 4-phase 20-level roadmap.
2. **Family Admin (`/family`)**:
   - Child cards and the **Progress & AI** growth banner share the exact backend calculation (`buildLearnerProgression`).
   - **Star Rules** inside **Progress & AI** and **About** reads `level_rules` directly from `/api/family/overview`.
3. **Platform Admin (`/platform`)**:
   - Expanding a family row displays **Level & Stars** for each child (`—` for guardians).
4. **Island mastery stars & resets**:
   - Map badges (`★ X/Y`) track lesson mastery (`0–3 ⭐` per lesson), independent from personal level.
   - Resetting a child's score inside the Parent Guide clears `attempts` and returns the child to `Lv.1 Little Sprout`.

---

## 6. Single Source of Truth & Code Map

| # | File | Responsibility |
| --- | --- | --- |
| 1 | `backend/src/lib/progression.ts` | `LEVEL_TIERS`, `STAGE_DAILY_STAR_CAP`, deduction limits, `buildLearnerProgression()`, `getLevelSystemRules()` |
| 2 | `backend/src/services/learning.ts` | `estimateMinutes()` timestamp-gap estimator and ascending `getAllAttemptsSummary()` replay |
| 3 | `backend/src/app.ts` | Exposes `progression` on `/api/edu/bootstrap`, `/api/edu/attempt`, and `/api/edu/learner/reset` |
| 4 | `backend/src/services/family.ts` | Shared progression math and `level_rules` payload for Family Admin |
| 5 | `frontend/play/index.html` / `app.js` / `app.css` | Progress ring, 20-level badge modal, level-up celebration, and real-time floating deltas |
| 6 | `frontend/family/family.js` / `family.css` | Child badges, growth banner, and **Level & Star Rules** modal |
| 7 | `backend/src/services/platform.ts`, `frontend/platform/platform.js` | Computes per-child level & stars inline via `computeEffectiveTotalStars()` |

---

## Changelog

| # | Date | Summary |
| --- | --- | --- |
| 1 | 2026-12-30 | Finalized Lv.1–Lv.20 ladder, stage daily caps (`S1:6 / S2:15 / S3+:30`), and timestamp-gap study-time formula. |
| 2 | 2026-12-30 | Scoped wrong-tap deductions to today's same-stage stars, froze gains/losses at daily cap, and added paired English/Chinese docs. |
