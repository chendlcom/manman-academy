import { curriculum, type AgeStageMeta } from './content';
import { todayStr } from './time';

export interface LevelTier {
  level: number;
  phase: string;
  min_stars: number;
  step_stars: number;
  title: string;
  icon: string;
  color: string;
}

export const LEVEL_TIERS: LevelTier[] = [
  // 萌芽启程（Lv.1–Lv.5）
  { level: 1, phase: '萌芽启程', min_stars: 0, step_stars: 0, title: '小芽芽', icon: '🌱', color: '#10b981' },
  { level: 2, phase: '萌芽启程', min_stars: 10, step_stars: 10, title: '亮晶晶', icon: '✨', color: '#22c55e' },
  { level: 3, phase: '萌芽启程', min_stars: 25, step_stars: 15, title: '小探险家', icon: '🐣', color: '#0ea5e9' },
  { level: 4, phase: '萌芽启程', min_stars: 45, step_stars: 20, title: '星星捕手', icon: '🎈', color: '#f59e0b' },
  { level: 5, phase: '萌芽启程', min_stars: 75, step_stars: 30, title: '小岛向导', icon: '🧭', color: '#f97316' },
  // 群岛航行（Lv.6–Lv.10）
  { level: 6, phase: '群岛航行', min_stars: 115, step_stars: 40, title: '乘风船长', icon: '⛵', color: '#6366f1' },
  { level: 7, phase: '群岛航行', min_stars: 165, step_stars: 50, title: '寻宝小将', icon: '🗺️', color: '#14b8a6' },
  { level: 8, phase: '群岛航行', min_stars: 225, step_stars: 60, title: '思考猫头鹰', icon: '🦉', color: '#0284c7' },
  { level: 9, phase: '群岛航行', min_stars: 300, step_stars: 75, title: '观察星探', icon: '🔭', color: '#7c3aed' },
  { level: 10, phase: '群岛航行', min_stars: 390, step_stars: 90, title: '群岛之星', icon: '🌟', color: '#eab308' },
  // 智慧远航（Lv.11–Lv.15）
  { level: 11, phase: '智慧远航', min_stars: 500, step_stars: 110, title: '智慧领航员', icon: '🚀', color: '#4f46e5' },
  { level: 12, phase: '智慧远航', min_stars: 630, step_stars: 130, title: '逻辑小达人', icon: '🧩', color: '#0891b2' },
  { level: 13, phase: '智慧远航', min_stars: 780, step_stars: 150, title: '小小博学家', icon: '📚', color: '#d97706' },
  { level: 14, phase: '智慧远航', min_stars: 960, step_stars: 180, title: '钻研先锋', icon: '🏆', color: '#ea580c' },
  { level: 15, phase: '智慧远航', min_stars: 1170, step_stars: 210, title: '智汇大冒险家', icon: '👑', color: '#db2777' },
  // 星海筑梦（Lv.16–Lv.20）
  { level: 16, phase: '星海筑梦', min_stars: 1420, step_stars: 250, title: '月光航海家', icon: '🌙', color: '#6366f1' },
  { level: 17, phase: '星海筑梦', min_stars: 1720, step_stars: 300, title: '追星梦想家', icon: '☄️', color: '#ec4899' },
  { level: 18, phase: '星海筑梦', min_stars: 2070, step_stars: 350, title: '星海探索王', icon: '🪐', color: '#8b5cf6' },
  { level: 19, phase: '星海筑梦', min_stars: 2470, step_stars: 400, title: '宇宙发现者', icon: '🌌', color: '#0ea5e9' },
  { level: 20, phase: '星海筑梦', min_stars: 2970, step_stars: 500, title: '银河筑梦师', icon: '🌈', color: '#06b6d4' },
];

export const MAX_LEVEL = LEVEL_TIERS.length;

export const STAGE_DAILY_STAR_CAP: Record<string, number> = {
  sprout_1_3: 6,
  preschool_3_6: 15,
  primary_low_6_8: 30,
  primary_high_9_12: 30,
  teen_12_15: 30,
};

export const MAX_WRONG_PENALTY_PER_ITEM_DAY = 2;

const PRIMARY_STAGE_MODULES = new Set(['english', 'pinyin', 'hanzi', 'math', 'break10', 'direction', 'ai', 'game']);

export type StarReason =
  | 'earned'
  | 'duplicate_today'
  | 'daily_cap'
  | 'wrong_penalty'
  | 'wrong_at_zero'
  | 'wrong_item_cap'
  | 'summary'
  | 'none';

export interface ComputedLevel {
  total_stars: number;
  level: number;
  phase: string;
  title: string;
  icon: string;
  color: string;
  min_stars: number;
  next_level_stars: number;
  stars_in_level: number;
  stars_needed_in_level: number;
  stars_to_next: number;
  progress_pct: number;
  next_title: string;
  next_icon: string;
  is_max_level: boolean;
}

export function getLevelSystemRules() {
  return {
    max_level: MAX_LEVEL,
    tiers: LEVEL_TIERS,
    stage_daily_caps: { ...STAGE_DAILY_STAR_CAP },
    max_wrong_penalty_per_item_day: MAX_WRONG_PENALTY_PER_ITEM_DAY,
  };
}

export function computeLevelFromStars(totalStarsInput: number): ComputedLevel {
  const totalStars = Math.max(0, Math.trunc(Number.isFinite(totalStarsInput) ? totalStarsInput : 0));
  const lastTier = LEVEL_TIERS[LEVEL_TIERS.length - 1];

  if (totalStars >= lastTier.min_stars) {
    return {
      total_stars: totalStars,
      level: lastTier.level,
      phase: lastTier.phase,
      title: lastTier.title,
      icon: lastTier.icon,
      color: lastTier.color,
      min_stars: lastTier.min_stars,
      next_level_stars: lastTier.min_stars,
      stars_in_level: totalStars - lastTier.min_stars,
      stars_needed_in_level: 0,
      stars_to_next: 0,
      progress_pct: 100,
      next_title: '',
      next_icon: '',
      is_max_level: true,
    };
  }

  let tierIdx = 0;
  for (let i = 0; i < LEVEL_TIERS.length; i += 1) {
    if (totalStars >= LEVEL_TIERS[i].min_stars) tierIdx = i;
    else break;
  }
  const cur = LEVEL_TIERS[tierIdx];
  const next = LEVEL_TIERS[tierIdx + 1];
  const starsInLevel = totalStars - cur.min_stars;
  const starsNeededInLevel = next.min_stars - cur.min_stars;
  const starsToNext = next.min_stars - totalStars;
  const progressPct = Math.min(100, Math.max(0, Math.round((starsInLevel / starsNeededInLevel) * 100)));

  return {
    total_stars: totalStars,
    level: cur.level,
    phase: cur.phase,
    title: cur.title,
    icon: cur.icon,
    color: cur.color,
    min_stars: cur.min_stars,
    next_level_stars: next.min_stars,
    stars_in_level: starsInLevel,
    stars_needed_in_level: starsNeededInLevel,
    stars_to_next: starsToNext,
    progress_pct: progressPct,
    next_title: next.title,
    next_icon: next.icon,
    is_max_level: false,
  };
}

export interface ProgressionAttemptLike {
  id?: unknown;
  module?: unknown;
  item_key?: unknown;
  is_correct?: unknown;
  created_at?: unknown;
}

export interface StageBreakdownItem {
  id: string;
  code: string;
  name: string;
  icon: string;
  color: string;
  stars: number;
  attempts: number;
  daily_cap: number;
  today_stars: number;
  is_current: boolean;
}

export interface LevelPreviewItem {
  level: number;
  phase: string;
  min_stars: number;
  step_stars: number;
  title: string;
  icon: string;
  color: string;
  unlocked: boolean;
  is_current: boolean;
}

export interface LearnerProgression extends ComputedLevel {
  today_stars: number;
  today_deducted: number;
  today_net_stars: number;
  daily_cap: number;
  today_stage_earned: number;
  last_star_delta: -1 | 0 | 1;
  last_star_reason: StarReason;
  total_attempts: number;
  stage_breakdown: StageBreakdownItem[];
  levels_preview: LevelPreviewItem[];
}

function firstStageId(raw: unknown): string {
  if (Array.isArray(raw) && raw.length > 0) {
    const val = String(raw[0] || '').trim();
    if (val) return val;
  }
  return '';
}

function extractStageFromRecord(rec: Record<string, unknown>): string {
  const cfg = rec.config && typeof rec.config === 'object' ? (rec.config as Record<string, unknown>) : null;
  return firstStageId(rec.age_stages) || (cfg ? firstStageId(cfg.age_stages) : '');
}

function sortAttemptsChrono(attempts: ProgressionAttemptLike[]): ProgressionAttemptLike[] {
  return attempts
    .map((item, idx) => ({ item, idx, ts: String(item.created_at || ''), id: Number(item.id ?? 0) || 0 }))
    .sort((a, b) => {
      if (a.ts && b.ts && a.ts !== b.ts) return a.ts < b.ts ? -1 : 1;
      if (a.id && b.id && a.id !== b.id) return a.id - b.id;
      return a.idx - b.idx;
    })
    .map((x) => x.item);
}

export function buildLearnerProgression(
  attempts: ProgressionAttemptLike[] = [],
  cmsIslands: Array<Record<string, unknown>> = [],
  cmsStages: Array<Record<string, unknown> | AgeStageMeta> = [],
  activeStageId = 'primary_low_6_8',
  todayStrOverride?: string,
): LearnerProgression {
  const today = String(todayStrOverride || '').trim() || todayStr();
  const orderedStagesSource = cmsStages.length > 0
    ? [...cmsStages].sort((a, b) => Number((a as Record<string, unknown>).sort_order ?? 10) - Number((b as Record<string, unknown>).sort_order ?? 10))
    : curriculum.AGE_STAGES;

  const validStageIds = new Set<string>();
  const stageMap = new Map<string, StageBreakdownItem>();
  for (const raw of orderedStagesSource) {
    const st = raw as Record<string, unknown>;
    const id = String(st.id || '').trim();
    if (!id || stageMap.has(id)) continue;
    validStageIds.add(id);
    stageMap.set(id, {
      id,
      code: String(st.code || id),
      name: String(st.name || id),
      icon: String(st.icon || '🏝️'),
      color: String(st.color || '#0ea5e9'),
      stars: 0,
      attempts: 0,
      daily_cap: STAGE_DAILY_STAR_CAP[id] ?? 30,
      today_stars: 0,
      is_current: id === activeStageId,
    });
  }

  // Lookup maps from CMS islands & nodes
  const itemLookup = new Map<string, string>();
  const gameNodeLookup = new Map<string, string>();
  for (const isl of cmsIslands) {
    const islStage = extractStageFromRecord(isl);
    const nodes = Array.isArray(isl.nodes) ? (isl.nodes as Array<Record<string, unknown>>) : [];
    for (const nd of nodes) {
      const nodeStage = extractStageFromRecord(nd) || islStage;
      if (!nodeStage) continue;
      const mod = String(nd.module || '').trim();
      const nid = String(nd.id || '').trim();
      if (mod === 'game' && nid) {
        if (!gameNodeLookup.has(nid)) gameNodeLookup.set(nid, nodeStage);
        if (!itemLookup.has(`game:${nid}`)) itemLookup.set(`game:${nid}`, nodeStage);
      }
      const keys = Array.isArray(nd.item_keys) ? nd.item_keys : [];
      for (const k of keys) {
        const keyStr = String(k || '').trim();
        if (mod && keyStr && !itemLookup.has(`${mod}:${keyStr}`)) {
          itemLookup.set(`${mod}:${keyStr}`, nodeStage);
        }
      }
    }
  }

  const ensureStageBucket = (stageId: string): StageBreakdownItem => {
    const existing = stageMap.get(stageId);
    if (existing) return existing;
    const fallbackId = validStageIds.has(activeStageId)
      ? activeStageId
      : (validStageIds.has('primary_low_6_8') ? 'primary_low_6_8' : (stageMap.keys().next().value || ''));
    if (fallbackId && stageMap.has(fallbackId)) {
      return stageMap.get(fallbackId)!;
    }
    const created: StageBreakdownItem = {
      id: stageId || 'primary_low_6_8',
      code: stageId || 'S3',
      name: stageId || '其他',
      icon: '⭐',
      color: '#0ea5e9',
      stars: 0,
      attempts: 0,
      daily_cap: STAGE_DAILY_STAR_CAP[stageId] ?? 30,
      today_stars: 0,
      is_current: stageId === activeStageId,
    };
    stageMap.set(created.id, created);
    return created;
  };

  const resolveStageForAttempt = (mod: string, key: string): string => {
    const exact = itemLookup.get(`${mod}:${key}`);
    if (exact) return exact;
    if (mod === 'game') {
      const nodeId = key.split(':')[0];
      const byNode = gameNodeLookup.get(nodeId);
      if (byNode) return byNode;
    }
    if (mod === 'rongbao') return 'sprout_1_3';
    if (mod === 'custom') {
      if (/^(life_|ls_|ns_)/.test(key)) return 'preschool_3_6';
      if (/^(clk_|rmb_)/.test(key)) return 'primary_low_6_8';
      return 'preschool_3_6';
    }
    if (PRIMARY_STAGE_MODULES.has(mod)) return 'primary_low_6_8';
    return activeStageId || 'primary_low_6_8';
  };

  const orderedAttempts = sortAttemptsChrono(attempts);
  const earnedItemDay = new Set<string>();
  const stageDayEarned = new Map<string, number>();
  const wrongItemDayCount = new Map<string, number>();

  let totalStars = 0;
  let todayEarned = 0;
  let todayDeducted = 0;
  let lastDelta: -1 | 0 | 1 = 0;
  let lastReason: StarReason = 'none';

  for (const att of orderedAttempts) {
    const mod = String(att.module || '').trim();
    const key = String(att.item_key || '').trim();
    const isCorrect = Boolean(att.is_correct);
    const day = String(att.created_at || '').slice(0, 10) || today;
    const resolvedStage = resolveStageForAttempt(mod, key);
    const bucket = ensureStageBucket(resolvedStage);
    bucket.attempts += 1;

    // Mini-game summary rows don't carry separate star deltas (rounds already do).
    if (mod === 'game' && !key.includes(':')) {
      lastDelta = 0;
      lastReason = 'summary';
      continue;
    }

    const dedupKey = `${day}|${mod}|${key}`;
    const stageDayKey = `${day}|${bucket.id}`;
    const cap = STAGE_DAILY_STAR_CAP[bucket.id] ?? 30;

    if (isCorrect) {
      if (earnedItemDay.has(dedupKey)) {
        lastDelta = 0;
        lastReason = 'duplicate_today';
        continue;
      }
      const curStageEarned = stageDayEarned.get(stageDayKey) || 0;
      if (curStageEarned >= cap) {
        lastDelta = 0;
        lastReason = 'daily_cap';
        continue;
      }
      earnedItemDay.add(dedupKey);
      stageDayEarned.set(stageDayKey, curStageEarned + 1);
      totalStars += 1;
      bucket.stars += 1;
      if (day === today) {
        todayEarned += 1;
        bucket.today_stars += 1;
      }
      lastDelta = 1;
      lastReason = 'earned';
    } else if (mod !== 'rongbao') {
      const prevWrong = wrongItemDayCount.get(dedupKey) || 0;
      if (prevWrong >= MAX_WRONG_PENALTY_PER_ITEM_DAY) {
        lastDelta = 0;
        lastReason = 'wrong_item_cap';
        continue;
      }
      wrongItemDayCount.set(dedupKey, prevWrong + 1);
      if (totalStars <= 0) {
        lastDelta = 0;
        lastReason = 'wrong_at_zero';
        continue;
      }
      totalStars -= 1;
      if (bucket.stars > 0) {
        bucket.stars -= 1;
      } else {
        let donor: StageBreakdownItem | null = null;
        for (const cand of stageMap.values()) {
          if (cand.stars > 0 && (!donor || cand.stars > donor.stars)) donor = cand;
        }
        if (donor) donor.stars -= 1;
      }
      if (day === today) {
        todayDeducted += 1;
      }
      lastDelta = -1;
      lastReason = 'wrong_penalty';
    } else {
      lastDelta = 0;
      lastReason = 'none';
    }
  }

  const levelInfo = computeLevelFromStars(totalStars);
  const levelsPreview: LevelPreviewItem[] = LEVEL_TIERS.map((t) => ({
    level: t.level,
    phase: t.phase,
    min_stars: t.min_stars,
    step_stars: t.step_stars,
    title: t.title,
    icon: t.icon,
    color: t.color,
    unlocked: totalStars >= t.min_stars,
    is_current: t.level === levelInfo.level,
  }));

  return {
    ...levelInfo,
    today_stars: todayEarned,
    today_deducted: todayDeducted,
    today_net_stars: todayEarned - todayDeducted,
    daily_cap: STAGE_DAILY_STAR_CAP[activeStageId] ?? 30,
    today_stage_earned: stageDayEarned.get(`${today}|${activeStageId}`) || 0,
    last_star_delta: lastDelta,
    last_star_reason: lastReason,
    total_attempts: attempts.length,
    stage_breakdown: [...stageMap.values()],
    levels_preview: levelsPreview,
  };
}

export function computeEffectiveTotalStars(
  attempts: ProgressionAttemptLike[] = [],
  cmsIslands: Array<Record<string, unknown>> = [],
  cmsStages: Array<Record<string, unknown> | AgeStageMeta> = [],
  activeStageId = 'primary_low_6_8',
): ComputedLevel {
  const prog = buildLearnerProgression(attempts, cmsIslands, cmsStages, activeStageId);
  return {
    total_stars: prog.total_stars,
    level: prog.level,
    phase: prog.phase,
    title: prog.title,
    icon: prog.icon,
    color: prog.color,
    min_stars: prog.min_stars,
    next_level_stars: prog.next_level_stars,
    stars_in_level: prog.stars_in_level,
    stars_needed_in_level: prog.stars_needed_in_level,
    stars_to_next: prog.stars_to_next,
    progress_pct: prog.progress_pct,
    next_title: prog.next_title,
    next_icon: prog.next_icon,
    is_max_level: prog.is_max_level,
  };
}
