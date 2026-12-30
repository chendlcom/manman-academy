import type { DbAdapter } from '../db/types';
import { getAgeStage, recommendAgeStage, type IslandDef } from '../lib/content';
import { buildLearnerProgression, getLevelSystemRules } from '../lib/progression';
import { hashPassword, hashPin, hashToken, randomHex, verifyPassword } from '../lib/crypto';
import { BadRequestError, ConflictError, ForbiddenError } from '../lib/errors';
import { daysAgoIso, nowIso, recentDateStrs, todayStr, weekdayLabel } from '../lib/time';
import {
  DEFAULT_FAMILY_ID,
  formatFamily,
  normalizeName,
  queueReplyEmail,
  validateEmail,
  validateFamilyName,
  validatePassword,
  validatePhone,
  type FamilyDto,
} from './auth';
import {
  COMPANION_LABELS,
  defaultLanUrls,
  ensureLearner,
  estimateMinutes,
  MODULE_LABELS,
  THEME_LABELS,
  VALID_COMPANIONS,
  VALID_THEMES,
  VALID_VISUAL_STYLES,
  VISUAL_STYLE_LABELS,
  type LanUrls,
} from './learning';
import {
  filterIslandsForStage,
  getCmsIslands,
  getCmsStage,
  getPublicSiteSettings,
  listCmsStages,
  logOp,
  tokenPreview,
} from './platform';

const VALID_ROLES = ['child', 'guardian'] as const;
const VALID_EXPERIENCE_MODES = ['islands', 'toybox'] as const;
export const VALID_FEEDBACK_CATEGORIES = ['功能建议', '内容纠错', '陪学困惑', '共创共建', '其他'] as const;
export const VALID_FEEDBACK_STATUSES = ['open', 'replied', 'resolved'] as const;
const ID_RE = /^[a-zA-Z0-9][a-zA-Z0-9_-]{1,47}$/;
const PIN_RE = /^\d{4,6}$/;

function jsonLoad<T>(raw: unknown, fallback: T): T {
  if (raw && typeof raw === 'object') return raw as T;
  try {
    return JSON.parse(String(raw || '')) as T;
  } catch {
    return fallback;
  }
}

export async function getFamily(db: DbAdapter, familyId = DEFAULT_FAMILY_ID): Promise<FamilyDto> {
  const row = await db.first<Record<string, unknown>>('SELECT * FROM families WHERE id = ?', [familyId]);
  if (!row) {
    const stamp = nowIso();
    return {
      id: familyId,
      name: '我的家庭',
      email: '',
      phone: '',
      guardian_name: '爸爸妈妈',
      notes: '',
      is_claimed: false,
      initialized: false,
      has_pin: false,
      status: 'active',
      last_login_at: '',
      created_at: stamp,
      updated_at: stamp,
    };
  }
  return formatFamily(row);
}

export async function updateFamily(
  db: DbAdapter,
  payload: Record<string, unknown>,
  opts: { familyId: string; actor?: string; ip?: string },
): Promise<FamilyDto> {
  const fid = opts.familyId;
  const current = await db.first<Record<string, unknown>>('SELECT * FROM families WHERE id = ?', [fid]);
  if (!current) throw new BadRequestError('未找到该家庭');

  let name = String(current.name);
  let nameNorm = String(current.name_norm || normalizeName(name));
  if (payload.name !== undefined && String(payload.name).trim()) {
    const v = validateFamilyName(payload.name);
    name = v.clean;
    nameNorm = v.norm;
    const dup = await db.first('SELECT 1 FROM families WHERE name_norm = ? AND id != ?', [nameNorm, fid]);
    if (dup) throw new ConflictError('该家庭名称已被其他家庭使用');
  }

  let email = String(current.email || '');
  if (payload.email !== undefined && String(payload.email).trim()) {
    email = validateEmail(payload.email);
    const dup = await db.first('SELECT 1 FROM families WHERE email = ? AND id != ?', [email, fid]);
    if (dup) throw new ConflictError('该邮箱已被其他家庭使用');
  }

  const phone = payload.phone !== undefined ? validatePhone(payload.phone) : String(current.phone || '');
  const guardianName = String(payload.guardian_name ?? current.guardian_name ?? '爸爸妈妈').trim().slice(0, 40) || '爸爸妈妈';
  const notes = String(payload.notes ?? current.notes ?? '').trim().slice(0, 500);

  let pwHash = String(current.password_hash || '');
  if (payload.new_password) {
    const newPw = validatePassword(payload.new_password);
    if (pwHash) {
      const curPw = String(payload.current_password || '');
      if (!(await verifyPassword(curPw, pwHash))) {
        throw new BadRequestError('当前密码不正确');
      }
    }
    pwHash = await hashPassword(newPw);
  }

  let pinHash = String(current.guardian_pin || '');
  if (payload.clear_pin) {
    pinHash = '';
  } else if (payload.guardian_pin !== undefined && String(payload.guardian_pin).trim()) {
    const rawPin = String(payload.guardian_pin).trim();
    if (!PIN_RE.test(rawPin)) throw new BadRequestError('家长 PIN 必须是 4–6 位数字');
    pinHash = await hashPin(rawPin);
  }

  const stamp = nowIso();
  await db.run(
    `UPDATE families
     SET name=?, name_norm=?, email=?, phone=?, guardian_name=?, notes=?,
         password_hash=?, guardian_pin=?, initialized=1, updated_at=?
     WHERE id=?`,
    [name, nameNorm, email, phone, guardianName, notes, pwHash, pinHash, stamp, fid],
  );
  await logOp(db, 'family.update', 'family', fid, { name, has_pin: Boolean(pinHash) }, opts.actor || guardianName, 'family', fid, opts.ip || '');
  return getFamily(db, fid);
}

export async function verifyGuardianPin(db: DbAdapter, pin: string, familyId = DEFAULT_FAMILY_ID): Promise<boolean> {
  const raw = String(pin || '').trim();
  const row = await db.first<{ guardian_pin: string }>('SELECT guardian_pin FROM families WHERE id = ?', [familyId]);
  const stored = String(row?.guardian_pin || '');
  if (!stored) return true;
  if (!raw) return false;
  return (await hashPin(raw)) === stored;
}

export async function listLearnersFull(
  db: DbAdapter,
  opts: { includeArchived?: boolean; familyId?: string | null } = {},
) {
  const clauses: string[] = [];
  const params: unknown[] = [];
  if (!opts.includeArchived) clauses.push('COALESCE(archived, 0) = 0');
  if (opts.familyId !== undefined && opts.familyId !== null) {
    clauses.push("COALESCE(family_id, 'default_family') = ?");
    params.push(opts.familyId);
  }
  let sql = 'SELECT * FROM learners';
  if (clauses.length > 0) sql += ` WHERE ${clauses.join(' AND ')}`;
  sql += ' ORDER BY COALESCE(sort_order, 10) ASC, is_primary DESC, id ASC';
  const rows = await db.all<Record<string, unknown>>(sql, params);
  const allCmsIslands = await getCmsIslands(db, true);
  const liveStages = await listCmsStages(db, false);
  const sevenDayStart = recentDateStrs(7, 0)[0];
  const out: Array<Record<string, unknown>> = [];
  for (const r of rows) {
    const lid = String(r.id);
    const attRows = await db.all<{ id: number; module: string; item_key: string; is_correct: number; created_at: string }>(
      'SELECT id, module, item_key, is_correct, created_at FROM attempts WHERE learner_id = ? ORDER BY created_at ASC, id ASC',
      [lid],
    );
    const lastAtt = attRows.length > 0 ? String(attRows[attRows.length - 1].created_at || '') : '';
    const evt = await db.first<{ cnt: number; last_at: string | null }>(
      'SELECT COUNT(*) AS cnt, MAX(created_at) AS last_at FROM activity_events WHERE learner_id = ?',
      [lid],
    );
    const recentRows = await db.all<Record<string, unknown>>(
      'SELECT independence, response_ms, module, created_at FROM attempts WHERE learner_id = ? AND substr(created_at,1,10) >= ?',
      [lid, sevenDayStart],
    );
    const recentDates = new Set<string>();
    let recentInd = 0;
    for (const rr of recentRows) {
      const d = String(rr.created_at || '').slice(0, 10);
      if (d) recentDates.add(d);
      if (String(rr.independence || '') === 'independent') recentInd += 1;
    }
    const lastEvt = String(evt?.last_at || '');
    const lastActiveAt = lastAtt >= lastEvt ? lastAtt : lastEvt;
    const role = String(r.role || 'child');
    const expMode = String(r.experience_mode || 'islands');
    const ageStage = String(r.age_stage || '').trim() || recommendAgeStage(String(r.birth_ym || ''), expMode, String(r.grade || ''));
    const prog = buildLearnerProgression(attRows, allCmsIslands, liveStages, ageStage);
    out.push({
      ...r,
      role,
      experience_mode: expMode,
      age_stage: ageStage,
      archived: Boolean(r.archived),
      is_primary: Boolean(r.is_primary),
      avatar_text: String(r.avatar_text || String(r.name || '').slice(0, 1)).slice(0, 2),
      attempts_count: attRows.length,
      total_stars: prog.total_stars,
      level: prog.level,
      level_title: prog.title,
      level_icon: prog.icon,
      level_progress_pct: prog.progress_pct,
      stars_to_next: prog.stars_to_next,
      is_max_level: prog.is_max_level,
      events_count: Number(evt?.cnt ?? 0),
      recent_7d_attempts: recentRows.length,
      recent_7d_minutes: estimateMinutes(recentRows),
      recent_7d_active_days: recentDates.size,
      recent_7d_independence_rate: recentRows.length > 0
        ? Math.round((recentInd / recentRows.length) * 1000) / 10
        : null,
      last_active_at: lastActiveAt,
    });
  }
  return out;
}

export async function upsertLearner(
  db: DbAdapter,
  payload: Record<string, unknown>,
  opts: { familyId: string; actor?: string; ip?: string },
) {
  const fid = opts.familyId;
  const rawId = String(payload.id || '').trim();
  const name = String(payload.name || '').trim().slice(0, 30);
  if (!name) throw new BadRequestError('孩子/角色昵称不能为空');

  let role = String(payload.role || 'child').trim();
  if (!(VALID_ROLES as readonly string[]).includes(role)) role = 'child';

  const hasExpMode = 'experience_mode' in payload && payload.experience_mode !== undefined && payload.experience_mode !== null;
  let expMode = String(payload.experience_mode || 'islands').trim();
  if (!(VALID_EXPERIENCE_MODES as readonly string[]).includes(expMode)) expMode = 'islands';

  const rawStage = String(payload.age_stage || '').trim();
  if (rawStage) {
    const validStage = await db.first('SELECT 1 FROM cms_stages WHERE id = ?', [rawStage]);
    if (!validStage) throw new BadRequestError(`未知年龄阶段：${rawStage}`);
  }

  const birthYm = String(payload.birth_ym || '').trim().slice(0, 16);
  const grade = String(payload.grade || payload.stage_note || '').trim().slice(0, 40);
  const stageNote = String(payload.stage_note || grade || '').trim().slice(0, 40);
  const avatarText = String(payload.avatar_text || name.slice(0, 1)).trim().slice(0, 2) || name.slice(0, 1);
  const interests = String(payload.interests || '').trim().slice(0, 200);
  const focusNotes = String(payload.focus_notes || '').trim().slice(0, 300);
  const dailyGoalMin = Math.max(5, Math.min(120, Math.trunc(Number(payload.daily_goal_min ?? 15) || 15)));
  const eyeRestWorkMin = Math.max(0, Math.min(60, Math.trunc(Number(payload.eye_rest_work_min ?? 0) || 0)));
  const sortOrder = Math.max(0, Math.min(999, Math.trunc(Number(payload.sort_order ?? 10) || 10)));
  const archived = payload.archived ? 1 : 0;

  const rawVisualStyle = payload.visual_style !== undefined && payload.visual_style !== null
    ? String(payload.visual_style).trim()
    : '';
  if (rawVisualStyle && !(VALID_VISUAL_STYLES as readonly string[]).includes(rawVisualStyle)) {
    throw new BadRequestError(`不支持的画风：${rawVisualStyle}`);
  }
  const rawCompanion = payload.companion !== undefined && payload.companion !== null
    ? String(payload.companion).trim()
    : '';
  if (rawCompanion && !(VALID_COMPANIONS as readonly string[]).includes(rawCompanion)) {
    throw new BadRequestError(`不支持的伙伴：${rawCompanion}`);
  }
  const hasTheme = payload.theme !== undefined && payload.theme !== null;
  const theme = hasTheme && (VALID_THEMES as readonly string[]).includes(String(payload.theme))
    ? String(payload.theme)
    : 'dino';

  const stamp = nowIso();
  let lid = rawId;
  let action = 'learner.create';
  let finalAgeStage = rawStage || (role === 'guardian' ? 'primary_low_6_8' : recommendAgeStage(birthYm, expMode, grade));
  let finalStyle = rawVisualStyle || 'storybook';
  let finalComp = rawCompanion || (finalAgeStage === 'sprout_1_3' ? 'mengke' : 'truck');

  if (rawId) {
    if (!ID_RE.test(rawId)) throw new BadRequestError('角色 ID 格式无效（需 2–48 位字母/数字/下划线/短横线）');
    const existing = await db.first<Record<string, unknown>>('SELECT * FROM learners WHERE id = ?', [rawId]);
    if (existing) {
      if (String(existing.family_id || DEFAULT_FAMILY_ID) !== fid) {
        throw new ForbiddenError('无权修改其他家庭的角色');
      }
      if (archived === 1) {
        const activeRow = await db.first<{ cnt: number }>(
          "SELECT COUNT(*) AS cnt FROM learners WHERE COALESCE(archived, 0) = 0 AND COALESCE(family_id, 'default_family') = ?",
          [fid],
        );
        if (Number(activeRow?.cnt ?? 0) <= 1) {
          throw new BadRequestError('本家庭至少保留 1 个启用中的角色');
        }
      }
      if (rawStage) {
        finalAgeStage = rawStage;
        if (role === 'guardian') {
          expMode = 'islands';
        } else {
          const stRow = await db.first<{ ui_mode: string }>('SELECT ui_mode FROM cms_stages WHERE id = ?', [finalAgeStage]);
          expMode = stRow?.ui_mode || getAgeStage(finalAgeStage).ui_mode;
        }
      } else if (hasExpMode && expMode === 'toybox' && existing.experience_mode !== 'toybox') {
        finalAgeStage = 'sprout_1_3';
      } else {
        finalAgeStage = String(existing.age_stage || '').trim() || recommendAgeStage(birthYm, expMode, grade);
        if (!hasExpMode) expMode = String(existing.experience_mode || 'islands');
      }

      finalStyle = rawVisualStyle || String(existing.visual_style || 'storybook');
      finalComp = rawCompanion || String(existing.companion || 'truck');
      const finalTheme = hasTheme ? theme : String(existing.theme || 'dino');
      const finalRest = 'eye_rest_work_min' in payload ? eyeRestWorkMin : Number(existing.eye_rest_work_min || 0);

      await db.run(
        `UPDATE learners
         SET name=?, role=?, experience_mode=?, age_stage=?, eye_rest_work_min=?,
             birth_ym=?, grade=?, stage_note=?, avatar_text=?, interests=?, focus_notes=?,
             daily_goal_min=?, visual_style=?, companion=?, theme=?, sort_order=?, archived=?, updated_at=?
         WHERE id=? AND COALESCE(family_id, 'default_family')=?`,
        [
          name, role, expMode, finalAgeStage, finalRest,
          birthYm, grade, stageNote, avatarText, interests, focusNotes,
          dailyGoalMin, finalStyle, finalComp, finalTheme, sortOrder, archived, stamp, rawId, fid,
        ],
      );
      action = 'learner.update';
    } else {
      if (role === 'guardian') expMode = 'islands';
      else if (rawStage || !hasExpMode) expMode = getAgeStage(finalAgeStage).ui_mode;
      await db.run(
        `INSERT INTO learners (
           id, family_id, name, is_primary, theme, stage_note, visual_style, companion,
           role, experience_mode, age_stage, eye_rest_work_min,
           birth_ym, grade, avatar_text, interests, focus_notes,
           daily_goal_min, sort_order, archived, created_at, updated_at
         ) VALUES (?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          rawId, fid, name, theme, stageNote, finalStyle, finalComp,
          role, expMode, finalAgeStage, eyeRestWorkMin,
          birthYm, grade, avatarText, interests, focusNotes,
          dailyGoalMin, sortOrder, archived, stamp, stamp,
        ],
      );
    }
  } else {
    if (role === 'guardian') expMode = 'islands';
    else if (rawStage || !hasExpMode) expMode = getAgeStage(finalAgeStage).ui_mode;
    lid = `kid_${Date.now() % 1_000_000}_${randomHex(2)}`;
    while (await db.first('SELECT 1 FROM learners WHERE id = ?', [lid])) {
      lid = `kid_${Date.now() % 1_000_000}_${randomHex(2)}`;
    }
    await db.run(
      `INSERT INTO learners (
         id, family_id, name, is_primary, theme, stage_note, visual_style, companion,
         role, experience_mode, age_stage, eye_rest_work_min,
         birth_ym, grade, avatar_text, interests, focus_notes,
         daily_goal_min, sort_order, archived, created_at, updated_at
       ) VALUES (?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        lid, fid, name, theme, stageNote, finalStyle, finalComp,
        role, expMode, finalAgeStage, eyeRestWorkMin,
        birthYm, grade, avatarText, interests, focusNotes,
        dailyGoalMin, sortOrder, archived, stamp, stamp,
      ],
    );
  }

  await logOp(db, action, 'learner', lid, { name, role, age_stage: finalAgeStage, visual_style: finalStyle, companion: finalComp, archived: Boolean(archived) }, opts.actor || 'guardian', 'family', fid, opts.ip || '');
  const saved = await db.first<Record<string, unknown>>('SELECT * FROM learners WHERE id = ?', [lid]);
  if (!saved) throw new Error('保存角色失败');
  return {
    ...saved,
    archived: Boolean(saved.archived),
    avatar_text: String(saved.avatar_text || String(saved.name || '').slice(0, 1)).slice(0, 2),
  };
}

export async function deleteLearner(
  db: DbAdapter,
  learnerId: string,
  opts: { familyId: string; actor?: string; ip?: string },
) {
  const lid = String(learnerId || '').trim();
  if (!lid) throw new BadRequestError('必须指定要删除的角色 ID');
  const existing = await ensureLearner(db, lid, opts.familyId);
  if (!existing.archived) {
    const cnt = await db.first<{ cnt: number }>(
      "SELECT COUNT(*) AS cnt FROM learners WHERE COALESCE(archived, 0) = 0 AND COALESCE(family_id, 'default_family') = ?",
      [opts.familyId],
    );
    if (Number(cnt?.cnt ?? 0) <= 1) {
      throw new BadRequestError('本家庭至少保留 1 个启用中的角色，无法删除最后一个');
    }
  }
  await db.run('DELETE FROM attempts WHERE learner_id = ?', [lid]);
  await db.run('DELETE FROM sessions WHERE learner_id = ?', [lid]);
  await db.run('DELETE FROM interest_events WHERE learner_id = ?', [lid]);
  await db.run('DELETE FROM parent_notes WHERE learner_id = ?', [lid]);
  await db.run('DELETE FROM activity_events WHERE learner_id = ?', [lid]);
  await db.run('DELETE FROM ai_coaching_reports WHERE learner_id = ?', [lid]);
  await db.run('DELETE FROM learner_theme_prefs WHERE learner_id = ?', [lid]);
  await db.run('DELETE FROM learners WHERE id = ?', [lid]);
  await logOp(db, 'learner.delete', 'learner', lid, { name: existing.name }, opts.actor || 'guardian', 'family', opts.familyId, opts.ip || '');
  return { deleted_id: lid, name: String(existing.name) };
}

// ==================== Activity Events ====================

export async function recordActivityEvent(
  db: DbAdapter,
  payload: Record<string, unknown>,
  familyId = DEFAULT_FAMILY_ID,
) {
  const learnerId = String(payload.learner_id || '').trim();
  if (!learnerId) throw new BadRequestError('learner_id 不能为空');
  await ensureLearner(db, learnerId, familyId);
  const eventType = String(payload.event_type || 'ui_action').trim().slice(0, 48) || 'ui_action';
  const islandId = String(payload.island_id || '').trim().slice(0, 48);
  const nodeId = String(payload.node_id || '').trim().slice(0, 64);
  const moduleName = String(payload.module || '').trim().slice(0, 32);
  const itemKey = String(payload.item_key || '').trim().slice(0, 80);
  const durationMs = Math.max(0, Math.min(3_600_000, Math.trunc(Number(payload.duration_ms ?? 0) || 0)));
  const pl = payload.payload && typeof payload.payload === 'object' ? payload.payload : {};
  const stamp = nowIso();
  const res = await db.run(
    `INSERT INTO activity_events (family_id, learner_id, event_type, island_id, node_id, module, item_key, duration_ms, payload_json, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [familyId, learnerId, eventType, islandId, nodeId, moduleName, itemKey, durationMs, JSON.stringify(pl).slice(0, 2000), stamp],
  );
  return { id: res.lastRowId, learner_id: learnerId, event_type: eventType, created_at: stamp };
}

export async function listActivityEvents(
  db: DbAdapter,
  opts: { familyId: string; learnerId?: string; days?: number; eventType?: string; limit?: number },
) {
  const since = daysAgoIso(Math.max(1, opts.days ?? 7));
  const limit = Math.max(1, Math.min(500, opts.limit ?? 120));
  const clauses = ["COALESCE(family_id, 'default_family') = ?", 'created_at >= ?'];
  const params: unknown[] = [opts.familyId, since];
  if (opts.learnerId) {
    clauses.push('learner_id = ?');
    params.push(opts.learnerId);
  }
  if (opts.eventType) {
    clauses.push('event_type = ?');
    params.push(opts.eventType);
  }
  params.push(limit);
  const rows = await db.all<Record<string, unknown>>(
    `SELECT * FROM activity_events WHERE ${clauses.join(' AND ')} ORDER BY id DESC LIMIT ?`,
    params,
  );
  return rows.map((r) => ({ ...r, payload: jsonLoad<Record<string, unknown>>(r.payload_json, {}) }));
}

// ==================== Island & Theme Prefs ====================

export async function getFamilyIslandPrefs(db: DbAdapter, familyId: string) {
  const islands = await getCmsIslands(db, false);
  const rows = await db.all<{ island_id: string; enabled: number }>(
    'SELECT island_id, enabled FROM family_island_prefs WHERE family_id = ?',
    [familyId],
  );
  const prefMap = new Map(rows.map((r) => [String(r.island_id), Boolean(r.enabled)]));
  return islands.map((isl) => ({
    id: isl.id,
    title: isl.title,
    subtitle: isl.subtitle || '',
    icon: isl.icon || '🏝️',
    color: isl.color || '#0ea5e9',
    node_count: Array.isArray(isl.nodes) ? isl.nodes.length : 0,
    family_enabled: prefMap.has(String(isl.id)) ? prefMap.get(String(isl.id))! : true,
  }));
}

export async function setFamilyIslandPrefs(
  db: DbAdapter,
  familyId: string,
  prefs: Record<string, unknown>,
  opts: { actor?: string; ip?: string } = {},
) {
  const validRows = await db.all<{ id: string }>('SELECT id FROM cms_islands');
  const validIds = new Set(validRows.map((r) => r.id));
  const stamp = nowIso();
  const saved: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(prefs || {})) {
    const clean = k.trim();
    if (!validIds.has(clean)) continue;
    const b = Boolean(v);
    saved[clean] = b;
    await db.run(
      `INSERT INTO family_island_prefs (family_id, island_id, enabled, updated_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(family_id, island_id) DO UPDATE SET enabled=excluded.enabled, updated_at=excluded.updated_at`,
      [familyId, clean, b ? 1 : 0, stamp],
    );
  }
  await logOp(db, 'family.islands.update', 'family_island_prefs', familyId, { prefs: saved }, opts.actor || 'guardian', 'family', familyId, opts.ip || '');
  return getFamilyIslandPrefs(db, familyId);
}

export async function getLearnerThemePrefs(db: DbAdapter, familyId: string, learnerId: string) {
  const lr = await ensureLearner(db, learnerId, familyId);
  const stageId = String(lr.age_stage || '').trim() || (lr.experience_mode === 'toybox' ? 'sprout_1_3' : 'primary_low_6_8');
  const stageMeta = await getCmsStage(db, stageId);
  const allIslands = await getCmsIslands(db, false);
  const stageIslands = filterIslandsForStage(allIslands, stageId);
  const famRows = await db.all<{ island_id: string; enabled: number }>(
    'SELECT island_id, enabled FROM family_island_prefs WHERE family_id = ?',
    [familyId],
  );
  const lrRows = await db.all<{ island_id: string; enabled: number }>(
    'SELECT island_id, enabled FROM learner_theme_prefs WHERE learner_id = ?',
    [learnerId],
  );
  const famMap = new Map(famRows.map((r) => [String(r.island_id), Boolean(r.enabled)]));
  const lrMap = new Map(lrRows.map((r) => [String(r.island_id), Boolean(r.enabled)]));
  const themes = stageIslands.map((isl) => {
    const iid = String(isl.id);
    const enabled = lrMap.has(iid) ? lrMap.get(iid)! : (famMap.has(iid) ? famMap.get(iid)! : true);
    return {
      id: iid,
      title: isl.title,
      subtitle: isl.subtitle || '',
      icon: isl.icon || '🏝️',
      color: isl.color || '#0ea5e9',
      node_count: Array.isArray(isl.nodes) ? isl.nodes.length : 0,
      enabled,
    };
  });
  return { learner: lr, stage: stageMeta, themes };
}

export async function setLearnerThemePrefs(
  db: DbAdapter,
  familyId: string,
  learnerId: string,
  prefs: Record<string, unknown>,
  opts: { actor?: string; ip?: string } = {},
) {
  await ensureLearner(db, learnerId, familyId);
  const validRows = await db.all<{ id: string }>('SELECT id FROM cms_islands');
  const validIds = new Set(validRows.map((r) => r.id));
  const stamp = nowIso();
  const saved: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(prefs || {})) {
    const clean = k.trim();
    if (!validIds.has(clean)) continue;
    const b = Boolean(v);
    saved[clean] = b;
    await db.run(
      `INSERT INTO learner_theme_prefs (learner_id, island_id, enabled, updated_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(learner_id, island_id) DO UPDATE SET enabled=excluded.enabled, updated_at=excluded.updated_at`,
      [learnerId, clean, b ? 1 : 0, stamp],
    );
  }
  await logOp(db, 'learner.themes.update', 'learner_theme_prefs', learnerId, { prefs: saved }, opts.actor || 'guardian', 'family', familyId, opts.ip || '');
  return getLearnerThemePrefs(db, familyId, learnerId);
}

export async function getEffectiveThemesForLearner(
  db: DbAdapter,
  familyId: string,
  learnerId: string,
  ageStage: string,
): Promise<IslandDef[]> {
  const islands = await getCmsIslands(db, false);
  const famRows = await db.all<{ island_id: string; enabled: number }>(
    'SELECT island_id, enabled FROM family_island_prefs WHERE family_id = ?',
    [familyId],
  );
  const lrRows = await db.all<{ island_id: string; enabled: number }>(
    'SELECT island_id, enabled FROM learner_theme_prefs WHERE learner_id = ?',
    [learnerId],
  );
  const famMap = new Map(famRows.map((r) => [String(r.island_id), Boolean(r.enabled)]));
  const lrMap = new Map(lrRows.map((r) => [String(r.island_id), Boolean(r.enabled)]));
  const enabledIslands = islands.filter((isl) => {
    const iid = String(isl.id);
    return lrMap.has(iid) ? lrMap.get(iid)! : (famMap.has(iid) ? famMap.get(iid)! : true);
  });
  return filterIslandsForStage(enabledIslands, ageStage) as unknown as IslandDef[];
}

export async function getLearnerAnalytics(
  db: DbAdapter,
  opts: { familyId: string; learnerId: string; days?: number },
) {
  const cleanDays = Math.max(1, Math.min(90, Math.floor(opts.days ?? 14)));
  const learner = await ensureLearner(db, opts.learnerId, opts.familyId);
  const learnerId = String(learner.id);
  const curDates = recentDateStrs(cleanDays, 0);
  const prevDates = recentDateStrs(cleanDays, cleanDays);
  const curStart = curDates[0];
  const curEnd = curDates[curDates.length - 1];
  const prevStart = prevDates[0];
  const prevEnd = prevDates[prevDates.length - 1];
  const today = todayStr();
  const yesterday = recentDateStrs(2, 0)[0];
  const goalMin = Number(learner.daily_goal_min || 15) || 15;

  const allWindowAttempts = await db.all<Record<string, unknown>>(
    'SELECT * FROM attempts WHERE learner_id = ? AND substr(created_at,1,10) >= ? ORDER BY created_at DESC LIMIT 4000',
    [learnerId, prevStart],
  );
  const curAttempts: Array<Record<string, unknown>> = [];
  const prevAttempts: Array<Record<string, unknown>> = [];
  for (const r of allWindowAttempts) {
    const day = String(r.created_at || '').slice(0, 10);
    if (day >= curStart && day <= curEnd) curAttempts.push(r);
    else if (day >= prevStart && day <= prevEnd) prevAttempts.push(r);
  }

  const evtRows = await db.all<Record<string, unknown>>(
    'SELECT * FROM activity_events WHERE learner_id = ? AND substr(created_at,1,10) >= ? ORDER BY id DESC LIMIT 300',
    [learnerId, curStart],
  );
  const intRows = await db.all<Record<string, unknown>>(
    'SELECT theme, source, COUNT(*) AS cnt FROM interest_events WHERE learner_id = ? AND substr(created_at,1,10) >= ? GROUP BY theme, source ORDER BY cnt DESC',
    [learnerId, curStart],
  );
  const noteRows = await db.all<Record<string, unknown>>(
    'SELECT id, module, note, created_at FROM parent_notes WHERE learner_id = ? ORDER BY created_at DESC LIMIT 20',
    [learnerId],
  );
  const lastAttRow = await db.first<{ last_at: string | null }>(
    'SELECT MAX(created_at) AS last_at FROM attempts WHERE learner_id = ?',
    [learnerId],
  );
  const lastEvtRow = await db.first<{ last_at: string | null }>(
    'SELECT MAX(created_at) AS last_at FROM activity_events WHERE learner_id = ?',
    [learnerId],
  );
  const lastAtt = String(lastAttRow?.last_at || '');
  const lastEvt = String(lastEvtRow?.last_at || '');
  const lastActiveAt = lastAtt >= lastEvt ? lastAtt : lastEvt;

  // Compute streak across recent 60 days
  const streakWindow = recentDateStrs(60, 0);
  const streakRows = await db.all<{ d: string }>(
    'SELECT DISTINCT substr(created_at,1,10) AS d FROM attempts WHERE learner_id = ? AND substr(created_at,1,10) >= ? ORDER BY d DESC',
    [learnerId, streakWindow[0]],
  );
  const streakSet = new Set(streakRows.map((r) => String(r.d || '')));
  let streakDays = 0;
  if (streakSet.has(today) || streakSet.has(yesterday)) {
    const startOffset = streakSet.has(today) ? 0 : 1;
    for (let i = 0; i < 60; i++) {
      const checkDate = recentDateStrs(1, startOffset + i)[0];
      if (streakSet.has(checkDate)) streakDays += 1;
      else break;
    }
  }

  const round1 = (v: number) => Math.round(v * 10) / 10;
  const pct = (num: number, den: number): number | null => (den > 0 ? round1((num / den) * 100) : null);

  // Aggregate current period
  const indCounts = { independent: 0, hinted: 0, guided: 0 };
  let curCorrect = 0;
  let challengeCount = 0;
  const todayRows: Array<Record<string, unknown>> = [];
  const dailyBuckets = new Map<string, Array<Record<string, unknown>>>();
  for (const d of curDates) dailyBuckets.set(d, []);

  interface ModAgg {
    module: string;
    label: string;
    attempts: number;
    correct: number;
    mistakes: number;
    independent: number;
    hinted: number;
    guided: number;
    rows: Array<Record<string, unknown>>;
  }
  const modMap = new Map<string, ModAgg>();
  const weakMap = new Map<string, {
    module: string;
    module_label: string;
    item_key: string;
    item_label: string;
    attempts: number;
    mistakes: number;
    non_independent: number;
    last_at: string;
  }>();

  for (const r of curAttempts) {
    const createdAt = String(r.created_at || '');
    const day = createdAt.slice(0, 10);
    if (dailyBuckets.has(day)) dailyBuckets.get(day)!.push(r);
    if (day === today) todayRows.push(r);
    if (Boolean(r.is_correct)) curCorrect += 1;
    if (Boolean(r.is_challenge)) challengeCount += 1;

    const indRaw = String(r.independence || 'independent');
    const ind: keyof typeof indCounts = indRaw === 'hinted' || indRaw === 'guided' ? indRaw : 'independent';
    indCounts[ind] += 1;

    const mod = String(r.module || '');
    let mAgg = modMap.get(mod);
    if (!mAgg) {
      mAgg = {
        module: mod,
        label: MODULE_LABELS[mod] ?? mod,
        attempts: 0,
        correct: 0,
        mistakes: 0,
        independent: 0,
        hinted: 0,
        guided: 0,
        rows: [],
      };
      modMap.set(mod, mAgg);
    }
    mAgg.attempts += 1;
    if (Boolean(r.is_correct)) mAgg.correct += 1;
    mAgg.mistakes += Number(r.mistakes_count || 0);
    mAgg[ind] += 1;
    mAgg.rows.push(r);

    const mistakes = Number(r.mistakes_count || 0);
    if (!r.is_correct || ind !== 'independent' || mistakes > 0) {
      const itemKey = String(r.item_key || '');
      const wk = `${mod}:${itemKey}`;
      let w = weakMap.get(wk);
      if (!w) {
        w = {
          module: mod,
          module_label: MODULE_LABELS[mod] ?? mod,
          item_key: itemKey,
          item_label: String(r.item_label || itemKey),
          attempts: 0,
          mistakes: 0,
          non_independent: 0,
          last_at: createdAt,
        };
        weakMap.set(wk, w);
      }
      w.attempts += 1;
      w.mistakes += mistakes;
      if (ind !== 'independent') w.non_independent += 1;
      if (createdAt > w.last_at) w.last_at = createdAt;
    }
  }

  // Aggregate previous period for comparison
  let prevCorrect = 0;
  let prevInd = 0;
  const prevActiveSet = new Set<string>();
  const prevModStats = new Map<string, { attempts: number; ind: number }>();
  for (const r of prevAttempts) {
    const day = String(r.created_at || '').slice(0, 10);
    if (day) prevActiveSet.add(day);
    if (Boolean(r.is_correct)) prevCorrect += 1;
    const isInd = String(r.independence || 'independent') === 'independent';
    if (isInd) prevInd += 1;
    const mod = String(r.module || '');
    const pm = prevModStats.get(mod) ?? { attempts: 0, ind: 0 };
    pm.attempts += 1;
    if (isInd) pm.ind += 1;
    prevModStats.set(mod, pm);
  }

  const totalAtt = curAttempts.length;
  const curMin = estimateMinutes(curAttempts);
  const prevAtt = prevAttempts.length;
  const prevMin = estimateMinutes(prevAttempts);
  const curIndRate = pct(indCounts.independent, totalAtt);
  const prevIndRate = pct(prevInd, prevAtt);
  const curAccRate = pct(curCorrect, totalAtt);
  const prevAccRate = pct(prevCorrect, prevAtt);

  let activeDays = 0;
  let goalMetDays = 0;
  const dailyTrend = curDates.map((date) => {
    const rows = dailyBuckets.get(date) || [];
    const mins = estimateMinutes(rows);
    if (rows.length > 0) activeDays += 1;
    if (mins >= goalMin) goalMetDays += 1;
    let dInd = 0;
    let dHint = 0;
    let dGuide = 0;
    let dCor = 0;
    const dModMap = new Map<string, number>();
    for (const rr of rows) {
      if (Boolean(rr.is_correct)) dCor += 1;
      const ir = String(rr.independence || 'independent');
      if (ir === 'hinted') dHint += 1;
      else if (ir === 'guided') dGuide += 1;
      else dInd += 1;
      const mod = String(rr.module || '');
      dModMap.set(mod, (dModMap.get(mod) ?? 0) + 1);
    }
    return {
      date,
      label: date.slice(5),
      weekday: weekdayLabel(date),
      attempts: rows.length,
      correct: dCor,
      minutes: mins,
      independent: dInd,
      hinted: dHint,
      guided: dGuide,
      independence_rate: pct(dInd, rows.length),
      accuracy_rate: pct(dCor, rows.length),
      modules: [...dModMap.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([module, count]) => ({ module, label: MODULE_LABELS[module] ?? module, count })),
    };
  });

  const modules = [...modMap.values()]
    .map((m) => {
      const rate = pct(m.independent, m.attempts);
      const pm = prevModStats.get(m.module);
      const pmRate = pm ? pct(pm.ind, pm.attempts) : null;
      return {
        module: m.module,
        label: m.label,
        attempts: m.attempts,
        correct: m.correct,
        accuracy_rate: pct(m.correct, m.attempts),
        independent: m.independent,
        hinted: m.hinted,
        guided: m.guided,
        independence_rate: rate,
        minutes: estimateMinutes(m.rows),
        mistakes: m.mistakes,
        trend_delta: rate !== null && pmRate !== null ? round1(rate - pmRate) : null,
      };
    })
    .sort((a, b) => b.attempts - a.attempts);

  const weakItems = [...weakMap.values()]
    .sort((a, b) => b.mistakes - a.mistakes || b.non_independent - a.non_independent || b.attempts - a.attempts)
    .slice(0, 10);

  const eyeRestCompleted = evtRows.filter((e) => String(e.event_type || '') === 'eye_rest_complete').length;

  // Build gentle data-driven insights
  const insights: Array<{ type: 'positive' | 'trend' | 'focus' | 'rhythm'; title: string; text: string }> = [];
  if (totalAtt === 0) {
    insights.push({
      type: 'rhythm',
      title: '等待开启新旅程',
      text: `近 ${cleanDays} 天还没有练习记录。陪孩子在学习主页玩 1 小关，这里就会自动长出成长曲线与独立度统计。`,
    });
  } else {
    insights.push({
      type: 'rhythm',
      title: '陪学节奏',
      text: `近 ${cleanDays} 天共活跃 ${activeDays} 天（累计约 ${curMin} 分钟，达标 ${goalMetDays} 天）${streakDays >= 2 ? `，已连续陪学 ${streakDays} 天` : ''}。`,
    });

    if (curIndRate !== null && prevIndRate !== null) {
      const delta = round1(curIndRate - prevIndRate);
      if (delta >= 2) {
        insights.push({
          type: 'trend',
          title: '独立性稳步上升',
          text: `独立完成率从上一周期的 ${prevIndRate}% 升到 ${curIndRate}%（+${delta} 个百分点），孩子越来越敢自己试了。`,
        });
      } else if (delta <= -2) {
        insights.push({
          type: 'trend',
          title: '挑战变难时的正常波动',
          text: `独立完成率较上一周期变化 ${delta} 个百分点（当前 ${curIndRate}%），可能接触了新内容，陪学时多留一点等待思考的时间即可。`,
        });
      } else {
        insights.push({
          type: 'trend',
          title: '独立性表现平稳',
          text: `近两个周期独立完成率稳定在 ${curIndRate}% 左右（上一周期 ${prevIndRate}%），节奏稳健。`,
        });
      }
    } else if (prevAtt === 0 && activeDays >= 2) {
      const activeDaysList = dailyTrend.filter((d) => d.attempts > 0);
      if (activeDaysList.length >= 2) {
        const mid = Math.floor(activeDaysList.length / 2);
        const h1 = activeDaysList.slice(0, mid);
        const h2 = activeDaysList.slice(mid);
        const h1Rate = pct(h1.reduce((s, d) => s + d.independent, 0), h1.reduce((s, d) => s + d.attempts, 0));
        const h2Rate = pct(h2.reduce((s, d) => s + d.independent, 0), h2.reduce((s, d) => s + d.attempts, 0));
        if (h1Rate !== null && h2Rate !== null) {
          const diff = round1(h2Rate - h1Rate);
          insights.push({
            type: 'trend',
            title: diff >= 2 ? '本周期后半段更熟练' : '本周期起步记录',
            text: `本周期前半段独立率 ${h1Rate}%，后半段 ${h2Rate}%（${diff >= 0 ? '+' : ''}${diff} 个百分点）；满两个周期后将自动展示跨周期对比。`,
          });
        }
      }
    }

    const bestMod = [...modules]
      .filter((m) => m.attempts >= 2 && m.independence_rate !== null)
      .sort((a, b) => Number(b.independence_rate) - Number(a.independence_rate) || b.attempts - a.attempts)[0];
    if (bestMod) {
      insights.push({
        type: 'positive',
        title: '最顺手的探索模块',
        text: `「${bestMod.label}」完成 ${bestMod.attempts} 次，独立完成率达 ${bestMod.independence_rate}%，可以顺着孩子的兴趣继续延伸。`,
      });
    }

    if (weakItems.length > 0) {
      const topWeak = weakItems.slice(0, 2).map((w) => `「${w.module_label} · ${w.item_label}」`).join('、');
      insights.push({
        type: 'focus',
        title: '建议温柔巩固',
        text: `近期在 ${topWeak} 停顿或提示较多，不急着纠错，每天挑 1 个换种玩法一起复看即可。`,
      });
    }
  }

  const labelMap = { ...THEME_LABELS, ...VISUAL_STYLE_LABELS, ...COMPANION_LABELS };
  const interests = intRows.map((r) => {
    const theme = String(r.theme || '');
    return {
      theme,
      source: String(r.source || ''),
      count: Number(r.cnt || 0),
      label: labelMap[theme] ?? theme,
    };
  });

  const parentNotes = noteRows.map((n) => {
    const mod = String(n.module || '');
    return {
      id: Number(n.id),
      module: mod,
      module_label: mod ? (MODULE_LABELS[mod] ?? mod) : '通用观察',
      note: String(n.note || ''),
      created_at: String(n.created_at || ''),
    };
  });

  const recentAttempts = curAttempts.slice(0, 60).map((r) => {
    const mod = String(r.module || '');
    return {
      id: Number(r.id),
      module: mod,
      module_label: MODULE_LABELS[mod] ?? mod,
      item_key: String(r.item_key || ''),
      item_label: String(r.item_label || r.item_key || ''),
      is_correct: Boolean(r.is_correct),
      independence: String(r.independence || 'independent'),
      mistakes_count: Number(r.mistakes_count || 0),
      is_challenge: Boolean(r.is_challenge),
      response_ms: Number(r.response_ms || 0),
      created_at: String(r.created_at || ''),
    };
  });

  // Siblings overview in the same family for the same period (exclude guardian test profile)
  const allCmsIslands = await getCmsIslands(db, true);
  const liveStages = await listCmsStages(db, false);
  const sibRows = await db.all<Record<string, unknown>>(
    "SELECT id, name, role, age_stage, experience_mode, birth_ym, grade FROM learners WHERE COALESCE(family_id, 'default_family') = ? AND COALESCE(archived, 0) = 0 AND COALESCE(role, 'child') != 'guardian' AND id != 'guardian' ORDER BY COALESCE(sort_order, 10) ASC, is_primary DESC, id ASC",
    [opts.familyId],
  );
  const siblingsOverview: Array<Record<string, unknown>> = [];
  let learnerAllAttempts: Array<{ id: number; module: string; item_key: string; is_correct: number; created_at: string }> | null = null;
  for (const sr of sibRows) {
    const sid = String(sr.id);
    const sAttRows = sid === learnerId
      ? curAttempts
      : await db.all<Record<string, unknown>>(
          'SELECT independence, response_ms, module, created_at FROM attempts WHERE learner_id = ? AND substr(created_at,1,10) >= ? AND substr(created_at,1,10) <= ?',
          [sid, curStart, curEnd],
        );
    const sDates = new Set<string>();
    let sInd = 0;
    for (const rr of sAttRows) {
      const d = String(rr.created_at || '').slice(0, 10);
      if (d) sDates.add(d);
      if (String(rr.independence || 'independent') === 'independent') sInd += 1;
    }
    const sAllRows = await db.all<{ id: number; module: string; item_key: string; is_correct: number; created_at: string }>(
      'SELECT id, module, item_key, is_correct, created_at FROM attempts WHERE learner_id = ? ORDER BY created_at ASC, id ASC',
      [sid],
    );
    if (sid === learnerId) learnerAllAttempts = sAllRows;
    const sLast = sid === learnerId ? lastActiveAt : (sAllRows.length > 0 ? String(sAllRows[sAllRows.length - 1].created_at || '') : '');
    const sExp = String(sr.experience_mode || 'islands');
    const sStage = String(sr.age_stage || '').trim() || recommendAgeStage(String(sr.birth_ym || ''), sExp, String(sr.grade || ''));
    const sProg = buildLearnerProgression(sAllRows, allCmsIslands, liveStages, sStage);
    siblingsOverview.push({
      id: sid,
      name: String(sr.name || sid),
      role: String(sr.role || 'child'),
      age_stage: sStage,
      attempts: sAttRows.length,
      minutes: estimateMinutes(sAttRows),
      active_days: sDates.size,
      independence_rate: pct(sInd, sAttRows.length),
      total_stars: sProg.total_stars,
      level: sProg.level,
      level_title: sProg.title,
      level_icon: sProg.icon,
      last_active_at: sLast,
    });
  }

  const stageId = String(learner.age_stage || '').trim()
    || recommendAgeStage(String(learner.birth_ym || ''), String(learner.experience_mode || 'islands'), String(learner.grade || ''));
  const allLearnerAttempts = learnerAllAttempts ?? await db.all<{ id: number; module: string; item_key: string; is_correct: number; created_at: string }>(
    'SELECT id, module, item_key, is_correct, created_at FROM attempts WHERE learner_id = ? ORDER BY created_at ASC, id ASC',
    [learnerId],
  );
  const progression = buildLearnerProgression(allLearnerAttempts, allCmsIslands, liveStages, stageId);

  return {
    progression,
    learner: {
      id: learnerId,
      name: String(learner.name || ''),
      role: String(learner.role || 'child'),
      age_stage: stageId,
      grade: String(learner.grade || learner.stage_note || ''),
      birth_ym: String(learner.birth_ym || ''),
      daily_goal_min: goalMin,
      eye_rest_work_min: Number(learner.eye_rest_work_min || 0),
      visual_style: String(learner.visual_style || 'storybook'),
      companion: String(learner.companion || 'truck'),
      interests: String(learner.interests || ''),
      focus_notes: String(learner.focus_notes || ''),
    },
    period_days: cleanDays,
    date_range: { start: curStart, end: curEnd },
    summary: {
      total_attempts: totalAtt,
      correct_count: curCorrect,
      accuracy_rate: curAccRate,
      estimated_minutes: curMin,
      today_minutes: estimateMinutes(todayRows),
      today_attempts: todayRows.length,
      today_goal_minutes: goalMin,
      active_days: activeDays,
      goal_met_days: goalMetDays,
      streak_days: streakDays,
      independence_rate: curIndRate,
      independence_counts: indCounts,
      challenge_count: challengeCount,
      total_events: evtRows.length,
      eye_rest_completed: eyeRestCompleted,
      last_active_at: lastActiveAt,
    },
    comparison: {
      prev_attempts: prevAtt,
      prev_minutes: prevMin,
      prev_active_days: prevActiveSet.size,
      prev_independence_rate: prevIndRate,
      prev_accuracy_rate: prevAccRate,
      attempts_delta: totalAtt - prevAtt,
      attempts_change_pct: prevAtt > 0 ? round1(((totalAtt - prevAtt) / prevAtt) * 100) : null,
      minutes_delta: round1(curMin - prevMin),
      active_days_delta: activeDays - prevActiveSet.size,
      independence_rate_delta: curIndRate !== null && prevIndRate !== null ? round1(curIndRate - prevIndRate) : null,
      accuracy_rate_delta: curAccRate !== null && prevAccRate !== null ? round1(curAccRate - prevAccRate) : null,
    },
    daily_trend: dailyTrend,
    modules,
    weak_items: weakItems,
    insights,
    interests,
    parent_notes: parentNotes,
    recent_attempts: recentAttempts,
    siblings_overview: siblingsOverview,
  };
}

// ==================== AI Analysis & Coaching ====================

export async function buildAiAnalysisPacket(
  db: DbAdapter,
  learnerId: string,
  days = 7,
  familyId?: string | null,
) {
  const cleanDays = Math.max(1, Math.min(90, Math.floor(days || 7)));
  const since = daysAgoIso(cleanDays - 1).slice(0, 10);
  const learner = await ensureLearner(db, learnerId, familyId);
  const ownerFam = String(learner.family_id || DEFAULT_FAMILY_ID);
  const famRow = await db.first<{ name: string; guardian_name: string; notes: string }>(
    'SELECT name, guardian_name, notes FROM families WHERE id = ?',
    [ownerFam],
  );
  const attRows = await db.all<Record<string, unknown>>(
    'SELECT * FROM attempts WHERE learner_id = ? AND substr(created_at,1,10) >= ? ORDER BY created_at DESC LIMIT 2000',
    [learnerId, since],
  );
  const lastRow = await db.first<{ last_at: string | null }>(
    'SELECT MAX(created_at) AS last_at FROM attempts WHERE learner_id = ?',
    [learnerId],
  );
  const evtRows = await db.all<Record<string, unknown>>(
    'SELECT * FROM activity_events WHERE learner_id = ? AND substr(created_at,1,10) >= ? ORDER BY id DESC LIMIT 300',
    [learnerId, since],
  );
  const noteRows = await db.all<Record<string, unknown>>(
    'SELECT module, note, created_at FROM parent_notes WHERE learner_id = ? ORDER BY created_at DESC LIMIT 20',
    [learnerId],
  );
  const intRows = await db.all<Record<string, unknown>>(
    'SELECT theme, source, COUNT(*) AS cnt FROM interest_events WHERE learner_id = ? AND substr(created_at,1,10) >= ? GROUP BY theme, source ORDER BY cnt DESC',
    [learnerId, since],
  );

  const today = todayStr();
  const activeDates = new Set<string>();
  const todayRows: Array<Record<string, unknown>> = [];
  let challengeCount = 0;
  const indCounts = { independent: 0, hinted: 0, guided: 0 };
  const byMod = new Map<string, Record<string, unknown>>();
  const weakMap = new Map<string, Record<string, unknown>>();
  for (const r of attRows) {
    const day = String(r.created_at || '').slice(0, 10);
    if (day) activeDates.add(day);
    if (day === today) todayRows.push(r);
    if (Boolean(r.is_challenge)) challengeCount += 1;

    const ind = String(r.independence || 'independent') as keyof typeof indCounts;
    if (ind in indCounts) indCounts[ind] += 1;
    const m = String(r.module || '');
    const st = (byMod.get(m) ?? {
      module: m,
      label: MODULE_LABELS[m] ?? m,
      attempts: 0,
      correct: 0,
      mistakes: 0,
      independent: 0,
      hinted: 0,
      guided: 0,
    }) as Record<string, number | string>;
    st.attempts = Number(st.attempts) + 1;
    st.correct = Number(st.correct) + (r.is_correct ? 1 : 0);
    st.mistakes = Number(st.mistakes) + (Number(r.mistakes_count) || 0);
    st[ind] = Number(st[ind] || 0) + 1;
    byMod.set(m, st);

    if (!r.is_correct || ind !== 'independent' || Number(r.mistakes_count || 0) > 0) {
      const k = `${m}:${String(r.item_key || '')}`;
      const w = (weakMap.get(k) ?? {
        module: m,
        module_label: MODULE_LABELS[m] ?? m,
        item_key: String(r.item_key || ''),
        item_label: String(r.item_label || ''),
        mistakes: 0,
        attempts: 0,
        non_independent: 0,
      }) as Record<string, number | string>;
      w.attempts = Number(w.attempts) + 1;
      w.mistakes = Number(w.mistakes) + (Number(r.mistakes_count) || 0);
      if (ind !== 'independent') w.non_independent = Number(w.non_independent) + 1;
      weakMap.set(k, w);
    }
  }

  const modules = [...byMod.values()].map((st) => ({
    ...st,
    independence_rate: Number(st.attempts) > 0
      ? Math.round((Number(st.independent) / Number(st.attempts)) * 1000) / 10
      : null,
  }));

  const labelMap = { ...THEME_LABELS, ...VISUAL_STYLE_LABELS, ...COMPANION_LABELS };
  const interests = intRows.map((r) => {
    const theme = String(r.theme || '');
    return {
      theme,
      source: String(r.source || ''),
      cnt: Number(r.cnt || 0),
      count: Number(r.cnt || 0),
      label: labelMap[theme] ?? theme,
    };
  });

  const eventSummary: Record<string, number> = {};
  for (const er of evtRows) {
    const et = String(er.event_type || '');
    eventSummary[et] = (eventSummary[et] ?? 0) + 1;
  }

  const weakItems = [...weakMap.values()]
    .sort((a, b) => Number(b.mistakes) - Number(a.mistakes) || Number(b.non_independent) - Number(a.non_independent))
    .slice(0, 12);

  const totalAtt = attRows.length;
  const indRate = totalAtt ? Math.round((indCounts.independent / totalAtt) * 1000) / 10 : null;
  const todayGoalMin = Number(learner.daily_goal_min || 15) || 15;

  const packet = {
    generated_at: nowIso(),
    period_days: cleanDays,
    family: famRow ?? { name: '我的家庭', guardian_name: '家长', notes: '' },
    learner: {
      id: learner.id,
      name: learner.name,
      birth_ym: learner.birth_ym || '',
      grade: learner.grade || learner.stage_note || '',
      interests: learner.interests || '',
      focus_notes: learner.focus_notes || '',
      daily_goal_min: todayGoalMin,
      visual_style: learner.visual_style || '',
      companion: learner.companion || '',
    },
    stats: {
      total_attempts: totalAtt,
      estimated_minutes: estimateMinutes(attRows),
      today_minutes: estimateMinutes(todayRows),
      today_attempts: todayRows.length,
      today_goal_minutes: todayGoalMin,
      active_days: activeDates.size,
      challenge_count: challengeCount,
      last_practice_at: String(lastRow?.last_at || ''),
      independence_rate: indRate,
      independence_counts: indCounts,
      modules,
      weak_items: weakItems,
      event_counts: eventSummary,
      total_events: evtRows.length,
    },
    interests,
    parent_notes: noteRows,
  };

  const prompt =
    `你是一位温和、务实的儿童教育陪学顾问。请根据下面孩子近 ${cleanDays} 天的真实学习与娱乐过程数据，给家长写一份可直接照做的辅导建议。\n` +
    `要求：1) 先肯定具体的进步和兴趣点；2) 指出最多 2 个最值得优先巩固的小卡点，说明可能原因；` +
    `3) 给出未来一周每天 15 分钟内就能玩的家庭互动方法（低压力、不责备、具体到一句可以问孩子的话）。\n\n` +
    `数据如下：\n${JSON.stringify(packet, null, 2)}`;

  return { packet, prompt };
}

export async function listAiCoachingReports(
  db: DbAdapter,
  opts: { familyId: string; learnerId?: string; limit?: number },
) {
  const clauses = ["COALESCE(family_id, 'default_family') = ?"];
  const params: unknown[] = [opts.familyId];
  if (opts.learnerId) {
    clauses.push('learner_id = ?');
    params.push(opts.learnerId);
  }
  params.push(Math.max(1, Math.min(100, opts.limit ?? 50)));
  const rows = await db.all<Record<string, unknown>>(
    `SELECT * FROM ai_coaching_reports WHERE ${clauses.join(' AND ')} ORDER BY id DESC LIMIT ?`,
    params,
  );
  return rows.map((r) => ({
    ...r,
    strengths: jsonLoad<unknown[]>(r.strengths_json, []),
    focus_areas: jsonLoad<unknown[]>(r.focus_areas_json, []),
    parent_tips: jsonLoad<unknown[]>(r.parent_tips_json, []),
  }));
}

export async function createAiCoachingReport(
  db: DbAdapter,
  payload: Record<string, unknown>,
  opts: { familyId: string; actor?: string; ip?: string },
) {
  const learnerId = String(payload.learner_id || '').trim();
  const summaryMd = String(payload.summary_md || '').trim().slice(0, 8000);
  if (!learnerId) throw new BadRequestError('必须选择孩子 learner_id');
  if (!summaryMd) throw new BadRequestError('建议正文不能为空');
  const title = String(payload.title || '阶段辅导建议').trim().slice(0, 100);
  const periodDays = Math.max(1, Math.min(90, Math.floor(Number(payload.period_days ?? 7) || 7)));
  const strengths = Array.isArray(payload.strengths) ? payload.strengths : [];
  const focusAreas = Array.isArray(payload.focus_areas) ? payload.focus_areas : [];
  const parentTips = Array.isArray(payload.parent_tips) ? payload.parent_tips : [];
  const modelUsed = String(payload.model_used || 'manual/ai').trim().slice(0, 60);

  await ensureLearner(db, learnerId, opts.familyId);
  const stamp = nowIso();
  const res = await db.run(
    `INSERT INTO ai_coaching_reports (
       family_id, learner_id, period_days, title, summary_md,
       strengths_json, focus_areas_json, parent_tips_json, model_used, created_at
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      opts.familyId, learnerId, periodDays, title, summaryMd,
      JSON.stringify(strengths), JSON.stringify(focusAreas), JSON.stringify(parentTips),
      modelUsed, stamp,
    ],
  );
  await logOp(db, 'coaching.create', 'ai_coaching_report', String(res.lastRowId), { learner_id: learnerId, title }, opts.actor || 'guardian', 'family', opts.familyId, opts.ip || '');
  return {
    id: res.lastRowId,
    family_id: opts.familyId,
    learner_id: learnerId,
    period_days: periodDays,
    title,
    summary_md: summaryMd,
    strengths,
    focus_areas: focusAreas,
    parent_tips: parentTips,
    model_used: modelUsed,
    created_at: stamp,
  };
}

// ==================== Family Integrations (Agent Token & LLM) ====================

export async function getFamilyIntegrations(db: DbAdapter, familyId: string, maskSecrets = true) {
  let row = await db.first<Record<string, unknown>>('SELECT * FROM family_integrations WHERE family_id = ?', [familyId]);
  if (!row) {
    const stamp = nowIso();
    await db.run(
      `INSERT OR IGNORE INTO family_integrations (
         family_id, agent_enabled, agent_token_hash, agent_token_preview,
         llm_base_url, llm_api_key, llm_model, coaching_prompt, updated_at
       ) VALUES (?, 1, '', '', '', '', '', '', ?)`,
      [familyId, stamp],
    );
    row = await db.first<Record<string, unknown>>('SELECT * FROM family_integrations WHERE family_id = ?', [familyId]);
  }
  const tokenHash = String(row?.agent_token_hash || '');
  const llmKey = String(row?.llm_api_key || '');
  const out: Record<string, unknown> = {
    enabled: row ? Boolean(row.agent_enabled) : true,
    has_token: Boolean(tokenHash),
    token_preview: String(row?.agent_token_preview || ''),
    llm_base_url: String(row?.llm_base_url || ''),
    llm_model: String(row?.llm_model || ''),
    has_llm_key: Boolean(llmKey),
    llm_api_key_masked: llmKey ? (llmKey.length > 8 ? `${llmKey.slice(0, 4)}…${llmKey.slice(-4)}` : '***') : '',
    coaching_prompt: String(row?.coaching_prompt || ''),
  };
  if (!maskSecrets) {
    out.llm_api_key = llmKey;
  }
  return out;
}

export async function updateFamilyIntegrations(
  db: DbAdapter,
  familyId: string,
  payload: Record<string, unknown>,
  opts: { actor?: string; ip?: string } = {},
) {
  const curRow = await db.first<Record<string, unknown>>('SELECT * FROM family_integrations WHERE family_id = ?', [familyId]);
  let tokHash = String(curRow?.agent_token_hash || '');
  let tokPrev = String(curRow?.agent_token_preview || '');
  let newPlain = '';
  if (payload.clear_token) {
    tokHash = '';
    tokPrev = '';
  } else if (payload.regenerate_token) {
    newPlain = `fef_${randomHex(20)}`;
    tokHash = await hashToken(newPlain);
    tokPrev = tokenPreview(newPlain);
  }
  const enabled = payload.enabled !== undefined ? (payload.enabled ? 1 : 0) : (curRow ? Number(curRow.agent_enabled) : 1);
  const llmBaseUrl = payload.llm_base_url !== undefined ? String(payload.llm_base_url || '').trim().slice(0, 300) : String(curRow?.llm_base_url || '');
  const llmModel = payload.llm_model !== undefined ? String(payload.llm_model || '').trim().slice(0, 100) : String(curRow?.llm_model || '');
  const coachingPrompt = payload.coaching_prompt !== undefined ? String(payload.coaching_prompt || '').trim().slice(0, 2000) : String(curRow?.coaching_prompt || '');
  let llmKey = String(curRow?.llm_api_key || '');
  if (payload.llm_api_key !== undefined) {
    const k = String(payload.llm_api_key || '').trim();
    if (k && !k.startsWith('***')) llmKey = k.slice(0, 300);
  }

  await db.run(
    `INSERT INTO family_integrations (
       family_id, agent_enabled, agent_token_hash, agent_token_preview,
       llm_base_url, llm_api_key, llm_model, coaching_prompt, updated_at
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(family_id) DO UPDATE SET
       agent_enabled=excluded.agent_enabled, agent_token_hash=excluded.agent_token_hash,
       agent_token_preview=excluded.agent_token_preview, llm_base_url=excluded.llm_base_url,
       llm_api_key=excluded.llm_api_key, llm_model=excluded.llm_model,
       coaching_prompt=excluded.coaching_prompt, updated_at=excluded.updated_at`,
    [familyId, enabled, tokHash, tokPrev, llmBaseUrl, llmKey, llmModel, coachingPrompt, nowIso()],
  );
  await logOp(db, 'family.integrations.update', 'family_integrations', familyId, { enabled: Boolean(enabled), has_token: Boolean(tokHash) }, opts.actor || 'guardian', 'family', familyId, opts.ip || '');
  const res = await getFamilyIntegrations(db, familyId, true);
  if (newPlain) res.new_token = newPlain;
  return res;
}

export async function generateCoachingReportViaLlm(
  db: DbAdapter,
  learnerId: string,
  days = 7,
  familyId = DEFAULT_FAMILY_ID,
) {
  const cfg = await getFamilyIntegrations(db, familyId, false);
  const baseUrl = String(cfg.llm_base_url || '').replace(/\/+$/, '');
  const apiKey = String(cfg.llm_api_key || '').trim();
  const model = String(cfg.llm_model || '').trim();
  if (!baseUrl || !model) {
    throw new BadRequestError('请先在「过程与 AI 辅导」配置 LLM Base URL 和模型名称，或复制提示词到自己的 Agent 中调用。');
  }
  const bundle = await buildAiAnalysisPacket(db, learnerId, days, familyId);
  const sysPrompt = String(cfg.coaching_prompt || '').trim() ||
    '你是一位温和、务实、尊重儿童天性的家庭教育陪学顾问。用清晰简洁的中文给家长写 15 分钟可执行建议，不要空话。';
  const endpoint = baseUrl.endsWith('/chat/completions') ? baseUrl : `${baseUrl}/chat/completions`;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

  const resp = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: sysPrompt },
        { role: 'user', content: bundle.prompt },
      ],
      temperature: 0.5,
    }),
  });
  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    throw new BadRequestError(`LLM 接口返回异常（HTTP ${resp.status}）：${errText.slice(0, 200)}`);
  }
  const data = (await resp.json()) as { choices?: Array<{ message?: { content?: string } }> };
  const text = String(data?.choices?.[0]?.message?.content || '').trim();
  if (!text) throw new BadRequestError('LLM 返回内容为空');
  return createAiCoachingReport(db, {
    learner_id: learnerId,
    period_days: days,
    title: `近 ${days} 天陪学观察与建议`,
    summary_md: text,
    model_used: model,
  }, { familyId, actor: 'llm' });
}

// ==================== Feedback Threads ====================

export async function listFeedbackThreads(
  db: DbAdapter,
  opts: { status?: string; familyId?: string | null; maskFamilyEmail?: boolean } = {},
) {
  const clauses: string[] = [];
  const params: unknown[] = [];
  if (opts.status && (VALID_FEEDBACK_STATUSES as readonly string[]).includes(opts.status)) {
    clauses.push('t.status = ?');
    params.push(opts.status);
  }
  if (opts.familyId !== undefined && opts.familyId !== null) {
    clauses.push("COALESCE(t.family_id, 'default_family') = ?");
    params.push(opts.familyId);
  }
  let sql = `
    SELECT t.*, COALESCE(f.name, '我的家庭') AS family_name, COALESCE(f.email, '') AS family_email
    FROM feedback_threads t
    LEFT JOIN families f ON f.id = t.family_id`;
  if (clauses.length > 0) sql += ` WHERE ${clauses.join(' AND ')}`;
  sql += ' ORDER BY t.updated_at DESC, t.id DESC';
  const threads = await db.all<Record<string, unknown>>(sql, params);
  const { maskEmail } = await import('./auth');
  const out: Array<Record<string, unknown>> = [];
  for (const t of threads) {
    const msgs = await db.all<Record<string, unknown>>(
      'SELECT * FROM feedback_messages WHERE thread_id = ? ORDER BY id ASC',
      [t.id],
    );
    out.push({
      ...t,
      family_email: opts.maskFamilyEmail ? maskEmail(String(t.family_email || '')) : String(t.family_email || ''),
      messages: msgs,
    });
  }
  return out;
}

export async function createFeedbackThread(
  db: DbAdapter,
  payload: Record<string, unknown>,
  opts: { familyId: string; ip?: string },
) {
  const content = String(payload.content || '').trim().slice(0, 2000);
  if (!content) throw new BadRequestError('留言内容不能为空');
  let title = String(payload.title || '').trim().slice(0, 100);
  if (!title) title = content.slice(0, 24);
  let category = String(payload.category || '功能建议').trim();
  if (!(VALID_FEEDBACK_CATEGORIES as readonly string[]).includes(category)) category = '其他';
  const learnerId = String(payload.learner_id || '').trim().slice(0, 48);
  const senderName = String(payload.sender_name || '家长').trim().slice(0, 40);

  if (learnerId) {
    const lr = await db.first<{ family_id: string }>('SELECT family_id FROM learners WHERE id = ?', [learnerId]);
    if (!lr || String(lr.family_id || DEFAULT_FAMILY_ID) !== opts.familyId) {
      throw new ForbiddenError('无权引用其他家庭的孩子');
    }
  }
  const stamp = nowIso();
  const res = await db.run(
    `INSERT INTO feedback_threads (family_id, learner_id, category, title, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, 'open', ?, ?)`,
    [opts.familyId, learnerId, category, title, stamp, stamp],
  );
  const tid = Number(res.lastRowId);
  await db.run(
    `INSERT INTO feedback_messages (thread_id, sender_role, sender_name, content, created_at)
     VALUES (?, 'parent', ?, ?, ?)`,
    [tid, senderName, content, stamp],
  );
  await logOp(db, 'feedback.create', 'feedback_thread', String(tid), { category, title }, senderName, 'family', opts.familyId, opts.ip || '');
  const all = await listFeedbackThreads(db, { familyId: opts.familyId });
  return all.find((t) => Number(t.id) === tid) ?? null;
}

export async function replyFeedbackThread(
  db: DbAdapter,
  threadId: number,
  content: string,
  opts: { senderRole: 'parent' | 'platform'; senderName: string; familyId?: string | null; ip?: string },
) {
  const clean = String(content || '').trim().slice(0, 2000);
  if (!clean) throw new BadRequestError('回复内容不能为空');
  const thread = await db.first<Record<string, unknown>>('SELECT * FROM feedback_threads WHERE id = ?', [threadId]);
  if (!thread) throw new BadRequestError('未找到该留言主题');
  const ownerFam = String(thread.family_id || DEFAULT_FAMILY_ID);
  if (opts.familyId && ownerFam !== opts.familyId) {
    throw new ForbiddenError('无权回复其他家庭的留言');
  }
  const stamp = nowIso();
  await db.run(
    `INSERT INTO feedback_messages (thread_id, sender_role, sender_name, content, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    [threadId, opts.senderRole, String(opts.senderName || '家长').slice(0, 40), clean, stamp],
  );
  const newStatus = opts.senderRole === 'platform' ? 'replied' : 'open';
  await db.run('UPDATE feedback_threads SET status = ?, updated_at = ? WHERE id = ?', [newStatus, stamp, threadId]);
  await logOp(db, `feedback.reply.${opts.senderRole}`, 'feedback_thread', String(threadId), { status: newStatus }, opts.senderName, opts.senderRole === 'platform' ? 'platform' : 'family', ownerFam, opts.ip || '');

  if (opts.senderRole === 'platform') {
    await queueReplyEmail(db, ownerFam, threadId, String(thread.title || ''), opts.senderName, clean);
  }
  const list = await listFeedbackThreads(db, { familyId: ownerFam, maskFamilyEmail: opts.senderRole === 'platform' });
  return list.find((t) => Number(t.id) === threadId) ?? null;
}

export async function setGuardianMode(
  db: DbAdapter,
  familyId: string,
  enabled: boolean,
  opts: { actor?: string; ip?: string } = {},
) {
  const stamp = nowIso();
  const rows = await db.all<Record<string, unknown>>(
    "SELECT * FROM learners WHERE COALESCE(family_id, 'default_family') = ? AND (role = 'guardian' OR id = 'guardian') ORDER BY id ASC",
    [familyId],
  );

  if (enabled) {
    if (rows.length > 0) {
      const firstId = String(rows[0].id);
      await db.run(
        "UPDATE learners SET archived = 0, role = 'guardian', updated_at = ? WHERE id = ?",
        [stamp, firstId],
      );
      for (const extra of rows.slice(1)) {
        await db.run('UPDATE learners SET archived = 1, updated_at = ? WHERE id = ?', [stamp, String(extra.id)]);
      }
    } else {
      let gid = `guard_${Date.now() % 1_000_000}_${randomHex(2)}`;
      while (await db.first('SELECT 1 FROM learners WHERE id = ?', [gid])) {
        gid = `guard_${Date.now() % 1_000_000}_${randomHex(2)}`;
      }
      await db.run(
        `INSERT INTO learners (
           id, family_id, name, is_primary, theme, stage_note, visual_style, companion,
           role, experience_mode, age_stage, eye_rest_work_min,
           birth_ym, grade, avatar_text, interests, focus_notes,
           daily_goal_min, sort_order, archived, created_at, updated_at
         ) VALUES (?, ?, '监护人', 0, 'dino', '', 'storybook', 'truck',
                   'guardian', 'islands', 'primary_low_6_8', 0,
                   '', '', '监', '', '',
                   15, 99, 0, ?, ?)`,
        [gid, familyId, stamp, stamp],
      );
    }
  } else {
    const childRow = await db.first<{ cnt: number }>(
      "SELECT COUNT(*) AS cnt FROM learners WHERE COALESCE(family_id, 'default_family') = ? AND COALESCE(archived, 0) = 0 AND COALESCE(role, 'child') != 'guardian' AND id != 'guardian'",
      [familyId],
    );
    if (Number(childRow?.cnt ?? 0) < 1) {
      throw new BadRequestError('请先至少保留 1 个孩子档案，再关闭监护人模式');
    }
    for (const r of rows) {
      await db.run('UPDATE learners SET archived = 1, updated_at = ? WHERE id = ?', [stamp, String(r.id)]);
    }
  }

  await logOp(db, 'family.guardian_mode.update', 'family', familyId, { enabled }, opts.actor || 'guardian', 'family', familyId, opts.ip || '');
  return { guardian_mode_enabled: enabled };
}

export async function getFamilyOverview(db: DbAdapter, familyId: string, lanUrls?: LanUrls) {
  const learners = await listLearnersFull(db, { includeArchived: true, familyId });
  const guardianModeEnabled = learners.some((l) => !l.archived && (l.role === 'guardian' || l.id === 'guardian'));
  const lids = learners.map((l) => String(l.id));
  let totalAttempts = 0;
  if (lids.length > 0) {
    const ph = lids.map(() => '?').join(',');
    const row = await db.first<{ cnt: number }>(`SELECT COUNT(*) AS cnt FROM attempts WHERE learner_id IN (${ph})`, lids);
    totalAttempts = Number(row?.cnt ?? 0);
  }
  const ev = await db.first<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM activity_events WHERE COALESCE(family_id, 'default_family') = ?", [familyId]);
  const rep = await db.first<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM ai_coaching_reports WHERE COALESCE(family_id, 'default_family') = ?", [familyId]);
  const openFb = await db.first<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM feedback_threads WHERE COALESCE(family_id, 'default_family') = ? AND status = 'open'", [familyId]);
  const totalFb = await db.first<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM feedback_threads WHERE COALESCE(family_id, 'default_family') = ?", [familyId]);
  const islands = await getFamilyIslandPrefs(db, familyId);
  return {
    family: await getFamily(db, familyId),
    learners,
    guardian_mode_enabled: guardianModeEnabled,
    islands,
    public_settings: await getPublicSiteSettings(db),
    level_rules: getLevelSystemRules(),
    counts: {
      learners: lids.length,
      enabled_islands: islands.filter((i) => i.family_enabled).length,
      total_islands: islands.length,
      attempts: totalAttempts,
      events: Number(ev?.cnt ?? 0),
      coaching_reports: Number(rep?.cnt ?? 0),
      open_feedback: Number(openFb?.cnt ?? 0),
      total_feedback: Number(totalFb?.cnt ?? 0),
    },
    lan_urls: lanUrls ?? defaultLanUrls(),
  };
}
