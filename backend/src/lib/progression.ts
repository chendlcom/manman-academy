import { curriculum, type AgeStageMeta } from './content';

export interface LevelTier {
  level: number;
  min_stars: number;
  title: string;
  icon: string;
  color: string;
}

export const LEVEL_TIERS: LevelTier[] = [
  { level: 1, min_stars: 0, title: '星星萌芽', icon: '🌱', color: '#10b981' },
  { level: 2, min_stars: 10, title: '闪亮小芽', icon: '✨', color: '#22c55e' },
  { level: 3, min_stars: 25, title: '启蒙小探险家', icon: '🧭', color: '#0ea5e9' },
  { level: 4, min_stars: 50, title: '星星收集官', icon: '🎈', color: '#f59e0b' },
  { level: 5, min_stars: 90, title: '群岛小队长', icon: '🏝️', color: '#f97316' },
  { level: 6, min_stars: 140, title: '智慧领航员', icon: '🚀', color: '#6366f1' },
  { level: 7, min_stars: 210, title: '追星小达人', icon: '🌟', color: '#eab308' },
  { level: 8, min_stars: 300, title: '群岛大冒险家', icon: '👑', color: '#ec4899' },
  { level: 9, min_stars: 420, title: '星海探索王', icon: '🪐', color: '#8b5cf6' },
  { level: 10, min_stars: 560, title: '银河筑梦师', icon: '🌈', color: '#06b6d4' },
];

const EXTRA_LEVEL_STEP = 150;
const PRIMARY_STAGE_MODULES = new Set(['english', 'pinyin', 'hanzi', 'math', 'break10', 'direction', 'ai', 'game']);

export interface ComputedLevel {
  total_stars: number;
  level: number;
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
}

export function computeLevelFromStars(totalStarsInput: number): ComputedLevel {
  const totalStars = Math.max(0, Math.trunc(Number.isFinite(totalStarsInput) ? totalStarsInput : 0));
  const lastTier = LEVEL_TIERS[LEVEL_TIERS.length - 1];

  if (totalStars >= lastTier.min_stars) {
    const extraLevels = Math.floor((totalStars - lastTier.min_stars) / EXTRA_LEVEL_STEP);
    const level = lastTier.level + extraLevels;
    const minStars = lastTier.min_stars + extraLevels * EXTRA_LEVEL_STEP;
    const nextLevelStars = minStars + EXTRA_LEVEL_STEP;
    const starsInLevel = totalStars - minStars;
    const starsNeededInLevel = EXTRA_LEVEL_STEP;
    const starsToNext = nextLevelStars - totalStars;
    const progressPct = Math.min(100, Math.max(0, Math.round((starsInLevel / starsNeededInLevel) * 100)));
    return {
      total_stars: totalStars,
      level,
      title: extraLevels > 0 ? `${lastTier.title} · 进阶` : lastTier.title,
      icon: lastTier.icon,
      color: lastTier.color,
      min_stars: minStars,
      next_level_stars: nextLevelStars,
      stars_in_level: starsInLevel,
      stars_needed_in_level: starsNeededInLevel,
      stars_to_next: starsToNext,
      progress_pct: progressPct,
      next_title: `${lastTier.title} · 进阶`,
      next_icon: lastTier.icon,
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
  };
}

export interface ProgressionAttemptLike {
  module?: unknown;
  item_key?: unknown;
  is_correct?: unknown;
}

export interface StageBreakdownItem {
  id: string;
  code: string;
  name: string;
  icon: string;
  color: string;
  stars: number;
  attempts: number;
  is_current: boolean;
}

export interface LevelPreviewItem {
  level: number;
  min_stars: number;
  title: string;
  icon: string;
  color: string;
  unlocked: boolean;
  is_current: boolean;
}

export interface LearnerProgression extends ComputedLevel {
  today_stars: number;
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

export function buildLearnerProgression(
  attempts: ProgressionAttemptLike[] = [],
  cmsIslands: Array<Record<string, unknown>> = [],
  cmsStages: Array<Record<string, unknown> | AgeStageMeta> = [],
  activeStageId = 'primary_low_6_8',
  todayStars = 0,
): LearnerProgression {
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
    // Pick activeStageId if valid, else primary_low_6_8 if valid, else first available stage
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
      is_current: stageId === activeStageId,
    };
    stageMap.set(created.id, created);
    return created;
  };

  let totalStars = 0;
  for (const att of attempts) {
    const mod = String(att.module || '').trim();
    const key = String(att.item_key || '').trim();
    const isCorrect = Boolean(att.is_correct);
    if (isCorrect) totalStars += 1;

    let resolvedStage = '';
    const exact = itemLookup.get(`${mod}:${key}`);
    if (exact) {
      resolvedStage = exact;
    } else if (mod === 'game') {
      const nodeId = key.split(':')[0];
      resolvedStage = gameNodeLookup.get(nodeId) || '';
    }
    if (!resolvedStage) {
      if (mod === 'rongbao') {
        resolvedStage = 'sprout_1_3';
      } else if (mod === 'custom') {
        if (/^(life_|ls_|ns_)/.test(key)) resolvedStage = 'preschool_3_6';
        else if (/^(clk_|rmb_)/.test(key)) resolvedStage = 'primary_low_6_8';
        else resolvedStage = 'preschool_3_6';
      } else if (PRIMARY_STAGE_MODULES.has(mod)) {
        resolvedStage = 'primary_low_6_8';
      } else {
        resolvedStage = activeStageId || 'primary_low_6_8';
      }
    }

    const bucket = ensureStageBucket(resolvedStage);
    bucket.attempts += 1;
    if (isCorrect) bucket.stars += 1;
  }

  const levelInfo = computeLevelFromStars(totalStars);
  const levelsPreview: LevelPreviewItem[] = LEVEL_TIERS.map((t) => ({
    level: t.level,
    min_stars: t.min_stars,
    title: t.title,
    icon: t.icon,
    color: t.color,
    unlocked: totalStars >= t.min_stars,
    is_current: t.level === levelInfo.level,
  }));

  return {
    ...levelInfo,
    today_stars: Math.max(0, Math.trunc(Number.isFinite(todayStars) ? todayStars : 0)),
    total_attempts: attempts.length,
    stage_breakdown: [...stageMap.values()],
    levels_preview: levelsPreview,
  };
}
