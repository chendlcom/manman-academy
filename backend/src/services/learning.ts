import type { DbAdapter } from '../db/types';
import { getHanziByChar } from '../lib/content';
import { BadRequestError, ForbiddenError } from '../lib/errors';
import { daysAgoIso, nowIso, todayStr } from '../lib/time';
import { DEFAULT_FAMILY_ID } from './auth';

export const VALID_INDEPENDENCE = ['independent', 'hinted', 'guided'] as const;
export const VALID_MODULES = [
  'hanzi', 'pinyin', 'math', 'break10', 'direction', 'english', 'rongbao', 'game', 'custom', 'ai',
] as const;
export const VALID_THEMES = ['dino', 'space', 'truck', 'zoo'] as const;
export const VALID_VISUAL_STYLES = ['storybook', 'candy'] as const;
export const VALID_COMPANIONS = ['mengke', 'truck'] as const;

export const THEME_LABELS: Record<string, string> = {
  dino: '恐龙岛',
  space: '太空站',
  truck: '工程车队',
  zoo: '动物园',
};
export const VISUAL_STYLE_LABELS: Record<string, string> = {
  storybook: '暖色绘本风',
  candy: '明快糖果风',
};
export const COMPANION_LABELS: Record<string, string> = {
  mengke: '星愿小萌灵',
  truck: '工程小卡车精灵',
};
export const MODULE_LABELS: Record<string, string> = {
  hanzi: '语文 · 写字',
  pinyin: '语文 · 拼音',
  math: '数学岛',
  break10: '数学 · 破十法',
  direction: '数学 · 方向与位置',
  english: '英语岛',
  rongbao: '萌芽启蒙',
  game: '游戏岛',
  ai: 'AI 岛',
  custom: '主题互动',
};

export interface LanUrls {
  port: number;
  local_hostname: string;
  ip: string;
  local_url: string;
  ip_url: string;
  primary_url: string;
  print_url: string;
}

export function defaultLanUrls(baseUrl = '', port = 8788): LanUrls {
  const clean = baseUrl ? baseUrl.replace(/\/+$/, '') : `http://127.0.0.1:${port}`;
  return {
    port,
    local_hostname: '',
    ip: '',
    local_url: `${clean}/`,
    ip_url: `${clean}/`,
    primary_url: `${clean}/`,
    print_url: `${clean}/api/edu/print-sheet`,
  };
}

export async function ensureLearner(
  db: DbAdapter,
  learnerId: string,
  familyId?: string | null,
): Promise<Record<string, unknown>> {
  const row = await db.first<Record<string, unknown>>('SELECT * FROM learners WHERE id = ?', [learnerId]);
  if (!row) throw new BadRequestError(`未知学习者：${learnerId}`);
  if (familyId !== undefined && familyId !== null) {
    const owner = String(row.family_id || DEFAULT_FAMILY_ID);
    if (owner !== familyId) throw new ForbiddenError('无权访问其他家庭的角色');
  }
  return row;
}

export async function listLearners(
  db: DbAdapter,
  opts: { includeArchived?: boolean; familyId?: string | null } = {},
): Promise<Array<Record<string, unknown>>> {
  const clauses: string[] = [];
  const params: unknown[] = [];
  if (!opts.includeArchived) clauses.push('COALESCE(archived, 0) = 0');
  if (opts.familyId !== undefined && opts.familyId !== null) {
    clauses.push("COALESCE(family_id, 'default_family') = ?");
    params.push(opts.familyId);
  }
  let sql = 'SELECT * FROM learners';
  if (clauses.length > 0) sql += ` WHERE ${clauses.join(' AND ')}`;
  sql += " ORDER BY COALESCE(sort_order, 10) ASC, CASE COALESCE(role, 'child') WHEN 'guardian' THEN 99 ELSE 1 END, id";
  return db.all(sql, params);
}

export async function getLearner(
  db: DbAdapter,
  learnerId: string,
  familyId?: string | null,
): Promise<Record<string, unknown>> {
  return ensureLearner(db, learnerId, familyId);
}

export async function updateLearnerPrefs(
  db: DbAdapter,
  learnerId: string,
  prefs: { visual_style?: string | null; companion?: string | null; theme?: string | null },
  familyId?: string | null,
): Promise<Record<string, unknown>> {
  if (prefs.visual_style !== undefined && prefs.visual_style !== null && !(VALID_VISUAL_STYLES as readonly string[]).includes(prefs.visual_style)) {
    throw new BadRequestError(`不支持的画风：${prefs.visual_style}`);
  }
  if (prefs.companion !== undefined && prefs.companion !== null && !(VALID_COMPANIONS as readonly string[]).includes(prefs.companion)) {
    throw new BadRequestError(`不支持的伙伴：${prefs.companion}`);
  }
  if (prefs.theme !== undefined && prefs.theme !== null && !(VALID_THEMES as readonly string[]).includes(prefs.theme)) {
    throw new BadRequestError(`不支持的主题：${prefs.theme}`);
  }

  const current = await ensureLearner(db, learnerId, familyId);
  const updates: string[] = [];
  const params: unknown[] = [];
  const events: Array<[string, string]> = [];
  const stamp = nowIso();

  if (prefs.visual_style !== undefined && prefs.visual_style !== null) {
    updates.push('visual_style = ?');
    params.push(prefs.visual_style);
    if (prefs.visual_style !== String(current.visual_style || '')) events.push([prefs.visual_style, 'style']);
  }
  if (prefs.companion !== undefined && prefs.companion !== null) {
    updates.push('companion = ?');
    params.push(prefs.companion);
    if (prefs.companion !== String(current.companion || '')) events.push([prefs.companion, 'companion']);
  }
  if (prefs.theme !== undefined && prefs.theme !== null) {
    updates.push('theme = ?');
    params.push(prefs.theme);
    events.push([prefs.theme, 'switch']);
  }

  if (updates.length > 0) {
    updates.push('updated_at = ?');
    params.push(stamp, learnerId);
    await db.run(`UPDATE learners SET ${updates.join(', ')} WHERE id = ?`, params);
  }
  for (const [val, source] of events) {
    await db.run(
      'INSERT INTO interest_events (learner_id, theme, source, created_at) VALUES (?, ?, ?, ?)',
      [learnerId, val, source, stamp],
    );
  }
  return ensureLearner(db, learnerId);
}

export function estimateMinutes(attempts: Array<Record<string, unknown>>): number {
  if (!attempts.length) return 0;
  const parsed = attempts.map((row, idx) => {
    const rawTs = String(row.created_at || '').trim();
    const ts = rawTs ? Date.parse(rawTs) : NaN;
    const ms = Number(row.response_ms ?? 0) || 0;
    const isToy = row.module === 'rongbao';
    return { idx, ts, responseSec: ms > 0 ? ms / 1000 : 0, isToy };
  });

  const hasAllTimestamps = parsed.every((p) => Number.isFinite(p.ts));
  let totalSec = 0;

  if (hasAllTimestamps) {
    const ordered = [...parsed].sort((a, b) => a.ts - b.ts || a.idx - b.idx);
    for (let i = 0; i < ordered.length; i += 1) {
      const cur = ordered[i];
      const leadIn = cur.isToy ? 5 : Math.min(45, Math.max(4, cur.responseSec || 12));
      if (i === 0) {
        totalSec += leadIn;
        continue;
      }
      const gapSec = (cur.ts - ordered[i - 1].ts) / 1000;
      if (gapSec <= 0) {
        totalSec += 0.5;
      } else if (gapSec <= 90) {
        totalSec += gapSec;
      } else {
        totalSec += cur.isToy ? 5 : Math.min(45, Math.max(5, cur.responseSec || 12));
      }
    }
  } else {
    for (const cur of parsed) {
      if (cur.responseSec > 0) {
        totalSec += Math.max(2, Math.min(60, cur.responseSec));
      } else {
        totalSec += cur.isToy ? 4 : 15;
      }
    }
  }

  return Math.round((totalSec / 60) * 10) / 10;
}

export async function getTodayCountsByModule(db: DbAdapter, learnerId: string): Promise<Record<string, number>> {
  const today = todayStr();
  const rows = await db.all<{ module: string; cnt: number }>(
    `SELECT module, COUNT(*) AS cnt FROM attempts
     WHERE learner_id = ? AND substr(created_at, 1, 10) = ? AND is_correct = 1 AND is_challenge = 0
     GROUP BY module`,
    [learnerId, today],
  );
  const out: Record<string, number> = {};
  for (const r of rows) out[String(r.module)] = Number(r.cnt);
  return out;
}

export async function getLearnerToday(db: DbAdapter, learnerId: string) {
  const today = todayStr();
  const lr = await db.first<{ daily_goal_min: number }>('SELECT daily_goal_min FROM learners WHERE id = ?', [learnerId]);
  const goalMinutes = Number(lr?.daily_goal_min || 15) || 15;
  const rows = await db.all<Record<string, unknown>>(
    'SELECT * FROM attempts WHERE learner_id = ? AND substr(created_at, 1, 10) = ? ORDER BY created_at DESC',
    [learnerId, today],
  );
  const stars = rows.filter((r) => Boolean(r.is_correct)).length;
  return { minutes: estimateMinutes(rows), goal_minutes: goalMinutes, attempts: rows.length, stars };
}

export async function getLearnerCounts(db: DbAdapter, familyId?: string | null) {
  const learners = await listLearners(db, { includeArchived: false, familyId });
  const out: Array<{ id: string; name: string; attempts: number; interest_events: number; parent_notes: number }> = [];
  for (const lr of learners) {
    const lid = String(lr.id);
    const att = await db.first<{ cnt: number }>('SELECT COUNT(*) AS cnt FROM attempts WHERE learner_id = ?', [lid]);
    const iev = await db.first<{ cnt: number }>('SELECT COUNT(*) AS cnt FROM interest_events WHERE learner_id = ?', [lid]);
    const nts = await db.first<{ cnt: number }>('SELECT COUNT(*) AS cnt FROM parent_notes WHERE learner_id = ?', [lid]);
    out.push({
      id: lid,
      name: String(lr.name),
      attempts: Number(att?.cnt ?? 0),
      interest_events: Number(iev?.cnt ?? 0),
      parent_notes: Number(nts?.cnt ?? 0),
    });
  }
  return out;
}

export async function resetLearnerProgress(
  db: DbAdapter,
  learnerId: string,
  includeNotes = false,
  familyId?: string | null,
) {
  const learner = await ensureLearner(db, learnerId, familyId);
  const a = await db.run('DELETE FROM attempts WHERE learner_id = ?', [learnerId]);
  const s = await db.run('DELETE FROM sessions WHERE learner_id = ?', [learnerId]);
  const i = await db.run('DELETE FROM interest_events WHERE learner_id = ?', [learnerId]);
  let nChanges = 0;
  if (includeNotes) {
    const n = await db.run('DELETE FROM parent_notes WHERE learner_id = ?', [learnerId]);
    nChanges = n.changes;
  }
  return {
    learner_id: learnerId,
    name: String(learner.name),
    deleted: {
      attempts: a.changes,
      sessions: s.changes,
      interest_events: i.changes,
      parent_notes: nChanges,
    },
  };
}

export async function recordInterest(
  db: DbAdapter,
  learnerId: string,
  theme: string,
  source = 'click',
  familyId?: string | null,
) {
  if (!(VALID_THEMES as readonly string[]).includes(theme)) {
    throw new BadRequestError(`不支持的主题：${theme}`);
  }
  const cleanSource = String(source || 'click').trim().slice(0, 40);
  await ensureLearner(db, learnerId, familyId);
  const stamp = nowIso();
  const res = await db.run(
    'INSERT INTO interest_events (learner_id, theme, source, created_at) VALUES (?, ?, ?, ?)',
    [learnerId, theme, cleanSource, stamp],
  );
  return { id: res.lastRowId, learner_id: learnerId, theme, source: cleanSource, created_at: stamp };
}

export async function recordAttempt(
  db: DbAdapter,
  payload: Record<string, unknown>,
  familyId?: string | null,
) {
  const learnerId = String(payload.learner_id || '').trim();
  const moduleName = String(payload.module || '').trim();
  const itemKey = String(payload.item_key || '').trim().slice(0, 80);
  const itemLabel = String(payload.item_label || itemKey).trim().slice(0, 120);
  const independence = String(payload.independence || 'independent').trim();

  if (!learnerId) throw new BadRequestError('learner_id 不能为空');
  if (!(VALID_MODULES as readonly string[]).includes(moduleName)) {
    throw new BadRequestError(`不支持的模块：${moduleName}`);
  }
  if (!itemKey) throw new BadRequestError('item_key 不能为空');
  if (!(VALID_INDEPENDENCE as readonly string[]).includes(independence)) {
    throw new BadRequestError(`independence 必须是 ${VALID_INDEPENDENCE.join(' / ')}`);
  }

  const isCorrect = payload.is_correct ? 1 : 0;
  const isChallenge = payload.is_challenge ? 1 : 0;
  const mistakesRaw = Number(payload.mistakes_count ?? 0);
  const responseRaw = Number(payload.response_ms ?? 0);
  if (!Number.isFinite(mistakesRaw) || !Number.isFinite(responseRaw)) {
    throw new BadRequestError('mistakes_count 和 response_ms 必须是数字');
  }
  const mistakesCount = Math.max(0, Math.min(99, Math.trunc(mistakesRaw)));
  const responseMs = Math.max(0, Math.min(3_600_000, Math.trunc(responseRaw)));

  const detail = payload.detail === undefined || payload.detail === null ? {} : payload.detail;
  if (typeof detail !== 'object' || Array.isArray(detail)) {
    throw new BadRequestError('detail 必须是对象');
  }
  const detailJson = JSON.stringify(detail).slice(0, 4000);

  await ensureLearner(db, learnerId, familyId);
  const stamp = nowIso();
  const res = await db.run(
    `INSERT INTO attempts (
       learner_id, module, item_key, item_label, is_correct,
       independence, mistakes_count, is_challenge, response_ms, detail_json, created_at
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [learnerId, moduleName, itemKey, itemLabel, isCorrect, independence, mistakesCount, isChallenge, responseMs, detailJson, stamp],
  );
  return {
    id: res.lastRowId,
    learner_id: learnerId,
    module: moduleName,
    item_key: itemKey,
    item_label: itemLabel,
    is_correct: Boolean(isCorrect),
    independence,
    mistakes_count: mistakesCount,
    is_challenge: Boolean(isChallenge),
    response_ms: responseMs,
    created_at: stamp,
  };
}

export async function recordNote(
  db: DbAdapter,
  learnerId: string,
  note: string,
  moduleName = '',
  familyId?: string | null,
) {
  const cleanNote = String(note || '').trim();
  if (!cleanNote) throw new BadRequestError('观察备注不能为空');
  if (cleanNote.length > 1000) throw new BadRequestError('观察备注不能超过 1000 字');
  const cleanMod = String(moduleName || '').trim();
  if (cleanMod && !(VALID_MODULES as readonly string[]).includes(cleanMod)) {
    throw new BadRequestError(`不支持的模块：${cleanMod}`);
  }
  await ensureLearner(db, learnerId, familyId);
  const stamp = nowIso();
  const res = await db.run(
    'INSERT INTO parent_notes (learner_id, module, note, created_at) VALUES (?, ?, ?, ?)',
    [learnerId, cleanMod, cleanNote, stamp],
  );
  return { id: res.lastRowId, learner_id: learnerId, module: cleanMod, note: cleanNote, created_at: stamp };
}

export async function getAllAttemptsSummary(db: DbAdapter, learnerId: string) {
  return db.all<{
    id: number;
    module: string;
    item_key: string;
    is_correct: number;
    independence: string;
    mistakes_count: number;
    created_at: string;
  }>(
    'SELECT id, module, item_key, is_correct, independence, mistakes_count, created_at FROM attempts WHERE learner_id = ? ORDER BY created_at ASC, id ASC',
    [learnerId],
  );
}

export async function getRecentAttempts(
  db: DbAdapter,
  learnerId: string,
  opts: { module?: string; days?: number; limit?: number } = {},
) {
  const since = daysAgoIso(Math.max(1, opts.days ?? 30));
  const limit = Math.max(1, Math.min(1000, opts.limit ?? 500));
  let sql = 'SELECT * FROM attempts WHERE learner_id = ? AND created_at >= ?';
  const params: unknown[] = [learnerId, since];
  if (opts.module) {
    sql += ' AND module = ?';
    params.push(opts.module);
  }
  sql += ' ORDER BY created_at DESC LIMIT ?';
  params.push(limit);
  return db.all<Record<string, unknown>>(sql, params);
}

export async function getWeakHanziChars(db: DbAdapter, learnerId: string, limit = 6): Promise<string[]> {
  const rows = await getRecentAttempts(db, learnerId, { module: 'hanzi', days: 30, limit: 500 });
  const scores = new Map<string, number>();
  for (const r of rows) {
    const key = String(r.item_key || '');
    if (key.length !== 1 || Boolean(r.is_challenge)) continue;
    const ind = String(r.independence || 'independent');
    const mistakes = Number(r.mistakes_count || 0);
    if (!r.is_correct || ind !== 'independent' || mistakes > 0) {
      const w = (r.is_correct ? 0 : 3) + mistakes + (ind === 'guided' ? 2 : ind === 'hinted' ? 1 : 0);
      scores.set(key, (scores.get(key) ?? 0) + w);
    }
  }
  return [...scores.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([ch]) => ch);
}

export async function getSummary(
  db: DbAdapter,
  opts: { days?: number; topN?: number; familyId?: string | null; lanUrls?: LanUrls } = {},
) {
  const days = Math.max(1, Math.min(90, Math.floor(opts.days ?? 7)));
  const topN = opts.topN ?? 8;
  const since = daysAgoIso(days - 1).slice(0, 10);
  const today = todayStr();
  const lanUrls = opts.lanUrls ?? defaultLanUrls();

  let childSql = `
    SELECT id, name, theme, stage_note, experience_mode, sort_order, is_primary
    FROM learners
    WHERE COALESCE(role, 'child') != 'guardian' AND COALESCE(archived, 0) = 0`;
  const childParams: unknown[] = [];
  if (opts.familyId !== undefined && opts.familyId !== null) {
    childSql += " AND COALESCE(family_id, 'default_family') = ?";
    childParams.push(opts.familyId);
  }
  childSql += ' ORDER BY COALESCE(sort_order, 10) ASC, is_primary DESC, id ASC';
  const allChildren = await db.all<Record<string, unknown>>(childSql, childParams);
  const learners = allChildren.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    theme: String(r.theme || 'dino'),
    stage_note: String(r.stage_note || ''),
  }));
  const activeIds = allChildren.map((r) => String(r.id));
  const primaryId = String(allChildren.find((r) => r.experience_mode !== 'toybox')?.id ?? activeIds[0] ?? '');
  const toyboxIds = allChildren.filter((r) => r.experience_mode === 'toybox').map((r) => String(r.id));

  const primaryRows = primaryId
    ? await db.all<Record<string, unknown>>(
        'SELECT * FROM attempts WHERE learner_id = ? AND substr(created_at,1,10) >= ? ORDER BY created_at DESC',
        [primaryId, since],
      )
    : [];

  let toyboxAttempts = 0;
  if (toyboxIds.length > 0) {
    const ph = toyboxIds.map(() => '?').join(',');
    const row = await db.first<{ cnt: number }>(
      `SELECT COUNT(*) AS cnt FROM attempts WHERE learner_id IN (${ph}) AND substr(created_at,1,10) >= ?`,
      [...toyboxIds, since],
    );
    toyboxAttempts = Number(row?.cnt ?? 0);
  }

  let interestRows: Array<{ theme: string; cnt: number }> = [];
  let noteRows: Array<Record<string, unknown>> = [];
  if (activeIds.length > 0) {
    const ph = activeIds.map(() => '?').join(',');
    interestRows = await db.all<{ theme: string; cnt: number }>(
      `SELECT theme, COUNT(*) AS cnt FROM interest_events
       WHERE learner_id IN (${ph}) AND substr(created_at,1,10) >= ?
       GROUP BY theme ORDER BY cnt DESC`,
      [...activeIds, since],
    );
    noteRows = await db.all<Record<string, unknown>>(
      `SELECT id, learner_id, module, note, created_at FROM parent_notes
       WHERE learner_id IN (${ph}) ORDER BY created_at DESC LIMIT 10`,
      activeIds,
    );
  }

  const lastRow = primaryId
    ? await db.first<{ last_at: string | null }>('SELECT MAX(created_at) AS last_at FROM attempts WHERE learner_id = ?', [primaryId])
    : null;

  const indCounts = { independent: 0, hinted: 0, guided: 0 };
  const byModule = new Map<string, Record<string, unknown>>();
  const weakMap = new Map<string, Record<string, unknown>>();
  const activeDates = new Set<string>();
  const todayRows: Array<Record<string, unknown>> = [];
  let challengeCount = 0;

  for (const row of primaryRows) {
    const createdAt = String(row.created_at || '');
    const day = createdAt.slice(0, 10);
    activeDates.add(day);
    if (day === today) todayRows.push(row);
    const ind = String(row.independence || 'independent') as keyof typeof indCounts;
    if (ind in indCounts) indCounts[ind] += 1;
    if (Boolean(row.is_challenge)) challengeCount += 1;

    const mod = String(row.module || '');
    const mStat = (byModule.get(mod) ?? {
      module: mod,
      label: MODULE_LABELS[mod] ?? mod,
      attempts: 0,
      independent: 0,
      hinted: 0,
      guided: 0,
      mistakes: 0,
      correct: 0,
    }) as Record<string, number | string>;
    mStat.attempts = Number(mStat.attempts) + 1;
    mStat[ind] = Number(mStat[ind] || 0) + 1;
    mStat.mistakes = Number(mStat.mistakes) + (Number(row.mistakes_count) || 0);
    mStat.correct = Number(mStat.correct) + (Number(row.is_correct) || 0);
    byModule.set(mod, mStat);

    const mistakes = Number(row.mistakes_count) || 0;
    if (!row.is_challenge && (!row.is_correct || ind !== 'independent' || mistakes > 0)) {
      const itemKey = String(row.item_key || '');
      const wk = `${mod}:${itemKey}`;
      const entry = (weakMap.get(wk) ?? {
        module: mod,
        module_label: MODULE_LABELS[mod] ?? mod,
        item_key: itemKey,
        item_label: String(row.item_label || itemKey),
        score: 0,
        mistakes: 0,
        non_independent: 0,
        attempts: 0,
        last_at: createdAt,
      }) as Record<string, number | string>;
      entry.attempts = Number(entry.attempts) + 1;
      entry.mistakes = Number(entry.mistakes) + mistakes;
      if (ind !== 'independent') entry.non_independent = Number(entry.non_independent) + 1;
      const weight = (row.is_correct ? 0 : 3) + mistakes + (ind === 'guided' ? 2 : ind === 'hinted' ? 1 : 0);
      entry.score = Number(entry.score) + weight;
      if (createdAt > String(entry.last_at)) entry.last_at = createdAt;
      weakMap.set(wk, entry);
    }
  }

  const modules: Array<Record<string, unknown>> = [];
  for (const mod of ['hanzi', 'pinyin', 'math', 'direction', 'english']) {
    const st = byModule.get(mod);
    if (st) {
      st.independence_rate = Math.round((Number(st.independent) / Number(st.attempts)) * 1000) / 10;
      modules.push(st);
    }
  }

  const weakItems = [...weakMap.values()]
    .sort((a, b) => Number(b.score) - Number(a.score) || Number(b.mistakes) - Number(a.mistakes) || String(a.last_at).localeCompare(String(b.last_at)))
    .slice(0, topN);

  const labelMap = { ...THEME_LABELS, ...VISUAL_STYLE_LABELS, ...COMPANION_LABELS };
  const interests = interestRows.map((r) => ({
    theme: r.theme,
    label: labelMap[r.theme] ?? r.theme,
    count: Number(r.cnt),
  }));

  const total = primaryRows.length;
  const indRate = total > 0 ? Math.round((indCounts.independent / total) * 1000) / 10 : null;

  return {
    has_data: Boolean(total || toyboxAttempts || noteRows.length),
    days,
    generated_at: nowIso(),
    total_attempts: total,
    estimated_minutes: estimateMinutes(primaryRows),
    today_minutes: estimateMinutes(todayRows),
    today_goal_minutes: 15,
    today_attempts: todayRows.length,
    active_days: activeDates.size,
    independence_rate: indRate,
    independence_counts: indCounts,
    challenge_count: challengeCount,
    modules,
    weak_items: weakItems,
    interests,
    recent_notes: noteRows,
    rongbao_attempts: toyboxAttempts,
    last_practice_at: String(lastRow?.last_at || ''),
    learners,
    lan_urls: lanUrls,
  };
}

function escapeHtml(s: string): string {
  return String(s ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] ?? c
  ));
}

export async function renderPrintSheetHtml(
  db: DbAdapter,
  learnerId: string,
  charsParam: string,
  familyId?: string | null,
): Promise<string> {
  const { curriculum } = await import('../lib/content');
  const requested = charsParam ? charsParam.split(',').map((c) => c.trim()).filter(Boolean) : [];
  const selected: Array<{ char: string; pinyin: string; word: string; tip: string; parent_hint: string }> = [];
  const seen = new Set<string>();

  for (const ch of requested) {
    const item = getHanziByChar(ch);
    if (item && !seen.has(ch)) {
      selected.push(item);
      seen.add(ch);
    }
  }
  if (selected.length === 0) {
    for (const ch of await getWeakHanziChars(db, learnerId, 6)) {
      const item = getHanziByChar(ch);
      if (item && !seen.has(ch)) {
        selected.push(item);
        seen.add(ch);
      }
    }
  }
  if (selected.length === 0) {
    for (const item of curriculum.HANZI_ITEMS.slice(0, 5)) selected.push(item);
  }
  const finalChars = selected.slice(0, 6);
  const learnerRow = await getLearner(db, learnerId, familyId);
  const learnerName = String(learnerRow.name || learnerId);

  const rowsHtml = finalChars.map((item, i) => {
    const ch = escapeHtml(item.char);
    return `
      <div class="char-row">
        <div class="char-meta">
          <div class="char-title">${i + 1}. <strong>${ch}</strong> <span class="py">${escapeHtml(item.pinyin)}</span> <span class="wd">(${escapeHtml(item.word)})</span></div>
          <div class="char-tip">${escapeHtml(item.tip)}</div>
        </div>
        <div class="grid-row">
          <div class="cell model"><span>${ch}</span></div>
          <div class="cell trace"><span>${ch}</span></div>
          <div class="cell trace"><span>${ch}</span></div>
          <div class="cell trace"><span>${ch}</span></div>
          <div class="cell"></div><div class="cell"></div><div class="cell"></div>
        </div>
      </div>`;
  }).join('');

  const guideHtml = finalChars.map((item, i) => `
    <tr>
      <td>${i + 1}</td>
      <td><strong>${escapeHtml(item.char)}</strong> ${escapeHtml(item.pinyin)}<br><small>${escapeHtml(item.word)}</small></td>
      <td>${escapeHtml(item.tip)}</td>
      <td>${escapeHtml(item.parent_hint)}</td>
    </tr>`).join('');

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>${escapeHtml(learnerName)} A4 田字格练习与家长小抄 · 慢慢学院</title>
<style>
  @page { size: A4 portrait; margin: 12mm 14mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: -apple-system, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif; color: #1f2937; background: #f8fafc; }
  .sheet { width: 210mm; min-height: 297mm; margin: 0 auto 14px; background: #fff; padding: 14mm; page-break-after: always; }
  .sheet:last-child { page-break-after: auto; }
  .sheet-head { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #0f766e; padding-bottom: 8px; margin-bottom: 14px; }
  .sheet-head h1 { margin: 0; font-size: 20px; }
  .sheet-head span { font-size: 12px; color: #64748b; }
  .char-row { margin-bottom: 14px; }
  .char-meta { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 5px; }
  .char-title { font-size: 15px; }
  .char-title .py { color: #0f766e; font-weight: 700; margin-left: 4px; }
  .char-title .wd { color: #64748b; font-size: 13px; }
  .char-tip { font-size: 11.5px; color: #475569; }
  .grid-row { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; }
  .cell { aspect-ratio: 1 / 1; border: 1.5px solid #cbd5e1; position: relative; display: flex; align-items: center; justify-content: center; font-size: 38px; font-weight: 500; }
  .cell::before, .cell::after { content: ""; position: absolute; border-color: #e2e8f0; border-style: dashed; pointer-events: none; }
  .cell::before { left: 0; right: 0; top: 50%; border-width: 1px 0 0 0; }
  .cell::after { top: 0; bottom: 0; left: 50%; border-width: 0 0 0 1px; }
  .cell span { position: relative; z-index: 1; }
  .cell.model span { color: #111827; }
  .cell.trace span { color: #cbd5e1; }
  .rhythm { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 14px; }
  .rbox { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; font-size: 12px; }
  .rbox strong { color: #0f766e; }
  table { width: 100%; border-collapse: collapse; font-size: 12.5px; margin-bottom: 14px; }
  th, td { border: 1px solid #cbd5e1; padding: 8px; text-align: left; vertical-align: top; }
  th { background: #f0fdfa; }
  .parent-box { background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 12px; font-size: 12.5px; line-height: 2; }
  .print-btn { position: fixed; right: 20px; bottom: 20px; background: #0f766e; color: #fff; border: 0; border-radius: 999px; padding: 10px 18px; font-size: 14px; font-weight: 700; cursor: pointer; }
  @media print { body { background: #fff; } .sheet { margin: 0; width: auto; min-height: auto; padding: 0; } .print-btn { display: none; } }
</style>
</head>
<body>
<button class="print-btn" onclick="window.print()">打印 A4</button>
<section class="sheet">
  <div class="sheet-head">
    <h1>${escapeHtml(learnerName)} · 田字格描红与独立书写（第 1 页）</h1>
    <span>慢慢学院 · 不着急，一笔一笔看起笔</span>
  </div>
  ${rowsHtml}
</section>
<section class="sheet">
  <div class="sheet-head">
    <h1>家长 15 分钟陪学引导小抄（第 2 页）</h1>
    <span>只给大人看 · 不把对错率给孩子看</span>
  </div>
  <div class="rhythm">
    <div class="rbox"><strong>① 3 分钟 · 示范</strong><p>先在 iPad 播笔顺动画 1 遍，大人用手指跟着空气画一次，只讲最关键的那 1 个易倒笔点。</p></div>
    <div class="rbox"><strong>② 8 分钟 · 引导</strong><p>孩子描淡灰格 2–3 遍。写歪不扣分，倒笔时轻轻指起笔位置：“小光点在这里招手”。</p></div>
    <div class="rbox"><strong>③ 4 分钟 · 独立尝试</strong><p>后 3 格关掉提示自己写。写完具体夸 1 个过程细节，到点就收工护眼。</p></div>
  </div>
  <table>
    <thead><tr><th>序号</th><th>生字</th><th>常见倒笔 / 笔顺提醒</th><th>一句温和提问</th></tr></thead>
    <tbody>${guideHtml}</tbody>
  </table>
  <div class="parent-box">
    <strong>陪学观察速记（不给孩子看）：</strong><br>
    • 哪些字是<strong>独立写对笔顺</strong>的？_________________________________________<br>
    • 哪些字需要<strong>提示起笔</strong>？_____________________________________________<br>
    • 今天孩子的专注信号 / 情绪变化：___________________________________________
  </div>
</section>
</body>
</html>`;
}
