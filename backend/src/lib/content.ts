import curriculumRaw from '../data/curriculum.json';
import grade1HanziRaw from '../data/grade1-hanzi.json';
import { monthsOldFromBirthYm, parseBirthYm } from './time';

export interface GameHanziItem {
  char: string;
  pinyin: string;
  pinyin_parts: string[];
  is_whole_syllable: boolean;
  tone_label: string;
  stroke_count: number;
  term: 'g1s1' | 'g1s2' | 'extra';
  term_label: string;
  unit: number;
  word: string;
  clue_word: string;
  emoji: string;
  svg: string;
  tip: string;
  parent_hint: string;
  audio_key: string;
  read_audio_key: string;
  read_tts_text: string;
}

export const ALL_GAME_HANZI = grade1HanziRaw as unknown as GameHanziItem[];
export const GRADE1_GAME_HANZI = ALL_GAME_HANZI;

export interface AgeStageMeta {
  id: string;
  code: string;
  name: string;
  age_label: string;
  ui_mode: string;
  default_work_min: number;
  default_break_min: number;
  default_daily_goal_min: number;
  icon: string;
  color: string;
  standard_ref: string;
  summary: string;
  sort_order: number;
  enabled?: boolean;
}

export interface HanziItem {
  char: string;
  key: string;
  pinyin: string;
  word: string;
  tip: string;
  parent_hint: string;
  phonics?: string[];
  is_whole_syllable?: boolean;
  tone_label?: string;
  audio_key: string;
  tts_text: string;
  read_audio_key: string;
  read_tts_text: string;
  [k: string]: unknown;
}

export interface CurriculumData {
  AGE_STAGES: AgeStageMeta[];
  HANZI_ITEMS: HanziItem[];
  PINYIN_PAIRS: Array<Record<string, unknown> & { id: string }>;
  MATH_ITEMS: Array<Record<string, unknown> & { key: string }>;
  MATH_CHALLENGES: Array<Record<string, unknown> & { key: string }>;
  BREAK10_ITEMS: Array<Record<string, unknown> & { key: string }>;
  ENGLISH_ITEMS: Array<Record<string, unknown> & { key: string }>;
  RONGBAO_CARDS: Array<Record<string, unknown>>;
  DIRECTION_ITEMS: Array<Record<string, unknown> & { key: string; title?: string }>;
  DIRECTION_SCENES: Record<string, unknown>;
  AI_ITEMS: Array<Record<string, unknown>>;
  CUSTOM_CURRICULUM_ITEMS: Array<Record<string, unknown>>;
  S2_LIFE_ITEMS: Array<Record<string, unknown>>;
  S2_NUMBER_SENSE_ITEMS: Array<Record<string, unknown>>;
  S2_LISTEN_ITEMS: Array<Record<string, unknown>>;
  S3_LIFE_MATH_ITEMS: Array<Record<string, unknown>>;
  ISLANDS: Array<Record<string, unknown> & { id: string; nodes: Array<Record<string, unknown>>; sections?: Array<Record<string, unknown>> }>;
  S1_TOYBOX_ISLANDS: Array<Record<string, unknown>>;
  S2_EXTRA_ISLANDS: Array<Record<string, unknown>>;
  S2_STARTER_NODE_IDS: string[];
  THEMES: Array<Record<string, unknown>>;
  VISUAL_STYLES: Array<Record<string, unknown>>;
  COMPANIONS: Array<Record<string, unknown>>;
  QUEST_BLUEPRINT: Array<{ id: string; title: string; target: number; [k: string]: unknown }>;
  PARENT_CHEATSHEET: Record<string, unknown>;
  OFFLINE_INFANT_GUIDE: Array<Record<string, unknown>>;
  UI_PROMPTS: Array<Record<string, unknown>>;
}

export const curriculum = curriculumRaw as unknown as CurriculumData;

const EXISTING_HANZI_CHAR_SET = new Set(curriculum.HANZI_ITEMS.map((h) => h.char));
export const ALL_HANZI_ITEMS: HanziItem[] = [
  ...curriculum.HANZI_ITEMS,
  ...ALL_GAME_HANZI
    .filter((h) => !EXISTING_HANZI_CHAR_SET.has(h.char))
    .map((h): HanziItem => ({
      char: h.char,
      key: h.char,
      pinyin: h.pinyin,
      pinyin_parts: h.pinyin_parts,
      is_whole_syllable: h.is_whole_syllable,
      tone_label: h.tone_label,
      stroke_count: h.stroke_count,
      word: h.word,
      tip: h.tip,
      parent_hint: h.parent_hint,
      audio_key: h.audio_key,
      tts_text: `${h.read_tts_text}${h.tip}`,
      read_audio_key: h.read_audio_key,
      read_tts_text: h.read_tts_text,
    })),
];

export const AGE_STAGE_MAP: Record<string, AgeStageMeta> = Object.fromEntries(
  curriculum.AGE_STAGES.map((s) => [s.id, s]),
);

export function getAgeStage(stageId: string): AgeStageMeta {
  return AGE_STAGE_MAP[stageId] ?? AGE_STAGE_MAP.primary_low_6_8 ?? curriculum.AGE_STAGES[0];
}

export function recommendAgeStage(birthYm = '', experienceMode = 'islands', grade = ''): string {
  const months = monthsOldFromBirthYm(birthYm);
  if (months !== null) {
    if (months < 36) return 'sprout_1_3';
    if (months < 72) return 'preschool_3_6';
    if (months < 108) return 'primary_low_6_8';
    if (months < 144) return 'primary_high_9_12';
    return 'teen_12_15';
  }
  const g = String(grade || '').trim();
  if (/四|五|六|[456]年级/.test(g)) return 'primary_high_9_12';
  if (/初中|七|八|九|[789]年级/.test(g)) return 'teen_12_15';
  if (/一|二|三|[123]年级/.test(g)) return 'primary_low_6_8';
  if (/幼|小班|中班|大班|启蒙|学前/.test(g)) return 'preschool_3_6';
  if (experienceMode === 'toybox') return 'sprout_1_3';
  return 'primary_low_6_8';
}

export { parseBirthYm };

export function getHanziByChar(ch: string): HanziItem | null {
  return ALL_HANZI_ITEMS.find((h) => h.char === ch) ?? null;
}

export function buildDailyQuest(attemptsByModule: Record<string, number> = {}) {
  const stations: Array<Record<string, unknown>> = [];
  let activeStation = '';
  let completedTotal = 0;

  for (const st of curriculum.QUEST_BLUEPRINT) {
    const doneCount = Number(attemptsByModule[st.id] ?? 0) || 0;
    const target = Number(st.target);
    const completed = doneCount >= target;
    if (completed) {
      completedTotal += 1;
    } else if (!activeStation) {
      activeStation = st.id;
    }
    stations.push({ ...st, done_count: doneCount, completed });
  }

  return {
    stations,
    completed_stations: completedTotal,
    total_stations: stations.length,
    all_completed: completedTotal === stations.length,
    active_station: activeStation || curriculum.QUEST_BLUEPRINT[0]?.id || '',
  };
}

export interface AttemptSummaryRow {
  module: string;
  item_key: string;
  is_correct: number | boolean;
  independence: string;
  mistakes_count: number;
}

export interface IslandNodeDef {
  id: string;
  module: string;
  title: string;
  section?: string;
  icon?: string;
  preview?: string;
  x?: number;
  y?: number;
  session_size?: number;
  is_boss?: boolean | number;
  game_type?: string;
  item_keys?: string[];
  requires?: { node_id?: string; min_stars?: number } | Record<string, unknown>;
  [k: string]: unknown;
}

export interface IslandDef {
  id: string;
  title: string;
  subtitle?: string;
  icon?: string;
  color?: string;
  x?: number;
  y?: number;
  nodes: IslandNodeDef[];
  sections?: Array<{ id: string; [k: string]: unknown }>;
  [k: string]: unknown;
}

function itemKeyMatches(mod: string, key: string, keySet: Set<string>): boolean {
  if (keySet.has(key)) return true;
  if (mod === 'hanzi' && key.length === 1 && keySet.has(key)) return true;
  return false;
}

export function buildWorldMap(attempts: AttemptSummaryRow[] = [], islandsDef?: IslandDef[]) {
  const sourceIslands: IslandDef[] = islandsDef ?? (curriculum.ISLANDS as unknown as IslandDef[]);

  // Aggregate best mastery per (module, item_key)
  const bestByItem = new Map<string, { ok: boolean; indOk: boolean; tries: number }>();
  for (const a of attempts) {
    const k = `${a.module}:${a.item_key}`;
    const prev = bestByItem.get(k) ?? { ok: false, indOk: false, tries: 0 };
    prev.tries += 1;
    if (Boolean(a.is_correct)) {
      prev.ok = true;
      if (a.independence === 'independent') prev.indOk = true;
    }
    bestByItem.set(k, prev);
  }

  let learnedHanziCount = 0;
  for (const [k, v] of bestByItem.entries()) {
    if (v.ok && k.startsWith('hanzi:') && k.length === 'hanzi:'.length + 1) {
      learnedHanziCount += 1;
    }
  }

  // First pass: calculate stars per node
  const starsByNodeId = new Map<string, number>();
  const nodeCalcMap = new Map<string, { mastered: number; total: number; stars: number; maxStars: number }>();

  for (const isl of sourceIslands) {
    for (const nd of isl.nodes || []) {
      const keys = Array.isArray(nd.item_keys) ? nd.item_keys.map(String) : [];
      const keySet = new Set(keys);
      const isGame = nd.module === 'game';
      let mastered = 0;
      let total = keys.length;
      let stars = 0;
      let maxStars = 3;

      if (isGame) {
        total = 1;
        const gameBest = bestByItem.get(`game:${nd.id}`);
        if (gameBest?.ok) {
          mastered = 1;
          stars = gameBest.indOk ? 3 : 2;
        }
      } else if (keys.length === 0) {
        total = 0;
        stars = 0;
      } else {
        for (const k of keys) {
          if (itemKeyMatches(nd.module, k, keySet)) {
            const b = bestByItem.get(`${nd.module}:${k}`);
            if (b?.ok) mastered += 1;
          }
        }
        const ratio = mastered / keys.length;
        if (ratio >= 1) stars = 3;
        else if (ratio >= 0.6) stars = 2;
        else if (mastered > 0) stars = 1;
        else stars = 0;
      }

      starsByNodeId.set(nd.id, stars);
      nodeCalcMap.set(nd.id, { mastered, total, stars, maxStars });
    }
  }

  let totalNodes = 0;
  let totalCompletedNodes = 0;
  let totalStars = 0;
  let maxStarsAll = 0;
  let recommendedIsland = '';
  let firstUnmaxedIsland = '';

  const islandsOut: Array<Record<string, unknown>> = [];

  for (const isl of sourceIslands) {
    const nodes = isl.nodes || [];
    const nodesOut: Array<Record<string, unknown>> = [];
    const secStats = new Map<string, { completed_nodes: number; total_nodes: number; stars: number; max_stars: number }>();

    let completedInIsland = 0;
    let unlockedInIsland = 0;
    let islandStars = 0;
    let islandMaxStars = 0;
    let recNodeId = '';

    for (const nd of nodes) {
      const calc = nodeCalcMap.get(nd.id) ?? { mastered: 0, total: 0, stars: 0, maxStars: 3 };
      const req = (nd.requires && typeof nd.requires === 'object' ? nd.requires : {}) as {
        node_id?: string;
        min_stars?: number;
      };
      let unlocked = true;
      let lockReason = '';
      if (req.node_id) {
        const have = starsByNodeId.get(String(req.node_id)) ?? 0;
        const need = Number(req.min_stars ?? 1) || 1;
        const isHanziMem = nd.id === 'gm_n4' || nd.game_type === 'memory_hanzi';
        if (isHanziMem) {
          if (have < need && learnedHanziCount < 4) {
            unlocked = false;
            lockReason = '先在语文岛写字学会至少 4 个字即可解锁';
          }
        } else if (have < need) {
          unlocked = false;
          lockReason = `先完成前置关卡（需 ${need} 星）`;
        }
      }
      const completed = calc.stars >= 1;
      if (unlocked) unlockedInIsland += 1;
      if (completed) completedInIsland += 1;
      if (unlocked && calc.stars < calc.maxStars && !recNodeId) {
        recNodeId = nd.id;
      }

      islandStars += calc.stars;
      islandMaxStars += calc.maxStars;

      const secId = String(nd.section || '');
      if (secId) {
        const st = secStats.get(secId) ?? { completed_nodes: 0, total_nodes: 0, stars: 0, max_stars: 0 };
        st.total_nodes += 1;
        if (completed) st.completed_nodes += 1;
        st.stars += calc.stars;
        st.max_stars += calc.maxStars;
        secStats.set(secId, st);
      }

      nodesOut.push({
        ...nd,
        mastered_count: calc.mastered,
        total_items: calc.total,
        stars: calc.stars,
        max_stars: calc.maxStars,
        completed,
        unlocked,
        lock_reason: lockReason,
        recommended: false,
      });
    }

    if (recNodeId) {
      for (const n of nodesOut) {
        if (n.id === recNodeId) n.recommended = true;
      }
      if (!recommendedIsland && isl.id !== 'games') {
        recommendedIsland = isl.id;
      }
    }
    if (!firstUnmaxedIsland && islandStars < islandMaxStars) {
      firstUnmaxedIsland = isl.id;
    }

    totalNodes += nodes.length;
    totalCompletedNodes += completedInIsland;
    totalStars += islandStars;
    maxStarsAll += islandMaxStars;

    const outIsland: Record<string, unknown> = {
      ...isl,
      completed_nodes: completedInIsland,
      unlocked_nodes: unlockedInIsland,
      total_nodes: nodes.length,
      island_stars: islandStars,
      max_stars: islandMaxStars,
      recommended: false,
      nodes: nodesOut,
    };

    if (Array.isArray(isl.sections) && isl.sections.length > 0) {
      let recSec = '';
      const sectionsOut = isl.sections.map((s) => {
        const st = secStats.get(s.id) ?? { completed_nodes: 0, total_nodes: 0, stars: 0, max_stars: 0 };
        if (st.completed_nodes < st.total_nodes && !recSec) recSec = s.id;
        return { ...s, ...st };
      });
      outIsland.sections = sectionsOut;
      outIsland.recommended_section = recSec || isl.sections[0].id;
    }

    islandsOut.push(outIsland);
  }

  const recIsland = recommendedIsland || firstUnmaxedIsland || sourceIslands[0]?.id || '';
  for (const isl of islandsOut) {
    isl.recommended = isl.id === recIsland;
  }

  return {
    total_nodes: totalNodes,
    completed_nodes: totalCompletedNodes,
    total_stars: totalStars,
    max_stars: maxStarsAll,
    recommended_island: recIsland,
    islands: islandsOut,
  };
}

export function orderItemsAdaptive<T extends Record<string, unknown>>(
  items: T[],
  attempts: Array<Record<string, unknown>>,
  keyField = 'key',
  challenges?: T[],
  challengeEvery = 5,
): T[] {
  const stats = new Map<string, { weak: number; mistakes: number; indOk: number }>();
  for (const att of attempts) {
    const k = String(att.item_key ?? '');
    const st = stats.get(k) ?? { weak: 0, mistakes: 0, indOk: 0 };
    const ind = String(att.independence ?? 'independent');
    const mistakes = Number(att.mistakes_count ?? 0) || 0;
    const isOk = Boolean(att.is_correct);
    if (!isOk || ind !== 'independent' || mistakes > 0) {
      st.weak += 1 + (ind === 'guided' ? 2 : ind === 'hinted' ? 1 : 0) + (!isOk ? 2 : 0);
      st.mistakes += mistakes;
    } else {
      st.indOk += 1;
    }
    stats.set(k, st);
  }

  const indexMap = new Map<T, number>();
  items.forEach((it, idx) => indexMap.set(it, idx));

  const ordered = [...items].sort((a, b) => {
    const ka = String(a[keyField] ?? '');
    const kb = String(b[keyField] ?? '');
    const sa = stats.get(ka) ?? { weak: 0, mistakes: 0, indOk: 0 };
    const sb = stats.get(kb) ?? { weak: 0, mistakes: 0, indOk: 0 };
    const d1 = -(sa.weak - sa.indOk) - -(sb.weak - sb.indOk);
    if (d1 !== 0) return d1;
    const d2 = -sa.mistakes - -sb.mistakes;
    if (d2 !== 0) return d2;
    return (indexMap.get(a) ?? 0) - (indexMap.get(b) ?? 0);
  });

  if (!challenges || challenges.length === 0) return ordered;

  const result: T[] = [];
  let chalIdx = 0;
  for (let i = 0; i < ordered.length; i++) {
    result.push(ordered[i]);
    if ((i + 1) % challengeEvery === 0 && chalIdx < challenges.length) {
      result.push(challenges[chalIdx]);
      chalIdx += 1;
    }
  }
  return result;
}
