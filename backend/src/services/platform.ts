import type { DbAdapter } from '../db/types';
import { getAgeStage, recommendAgeStage } from '../lib/content';
import { computeEffectiveTotalStars } from '../lib/progression';
import { constantTimeEqualStr, hashToken, randomHex } from '../lib/crypto';
import { BadRequestError } from '../lib/errors';
import { nowIso, recentDateStrs } from '../lib/time';
import { maskEmail, maskPhone, revokeFamilySessions } from './auth';
import { defaultLanUrls, type LanUrls } from './learning';

const VALID_FAMILY_STATUSES = ['active', 'disabled'] as const;
const VALID_FEEDBACK_STATUSES = ['open', 'replied', 'resolved'] as const;
const COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const SAFE_URL_RE = /^https?:\/\//i;
const SAFE_DATA_IMG_RE = /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/;
const ID_RE = /^[a-zA-Z0-9][a-zA-Z0-9_-]{1,47}$/;

export const DEFAULT_SITE_SETTINGS: Record<string, Record<string, unknown>> = {
  site_profile: {
    site_title: '慢慢学院',
    tagline: '不着急，慢慢来，把世界真的弄懂。',
    open_source_note: '慢慢学院永久免费、无广告，家庭数据严格隔离。不在乎考多少分，只在乎孩子真正理解了什么、保持钻研精神与有活力的生活态度。',
    repo_url: 'https://github.com/chendlcom/manman-academy',
  },
  donation: {
    enabled: true,
    headline: '本系统永久免费，自愿支持共创',
    description: '如果这套陪学工具帮到了你和孩子，欢迎自愿支持，用于持续打磨课程、语音与互动玩法。',
    qr_label: '赞赏二维码或链接（可在后台自定义）',
    donate_url: '',
    qr_image_data: '',
    thank_you_note: '无论是否捐赠，所有学习功能永远完全免费开放。',
  },
  registration: {
    enabled: true,
    notice: '欢迎新家庭注册使用，所有数据按家庭严格隔离。',
  },
  smtp: {
    enabled: false,
    host: '',
    port: 587,
    use_tls: true,
    username: '',
    password: '',
    from_email: '',
    from_name: '慢慢学院',
  },
  platform_agent_api: {
    enabled: true,
    token_hash: '',
    token_preview: '',
  },
};

export function tokenPreview(raw: string): string {
  const t = String(raw || '');
  if (!t) return '';
  return t.length > 12 ? `${t.slice(0, 7)}…${t.slice(-4)}` : '***';
}

function jsonLoad<T>(raw: unknown, fallback: T): T {
  if (raw && typeof raw === 'object') return raw as T;
  try {
    return JSON.parse(String(raw || '')) as T;
  } catch {
    return fallback;
  }
}

function sanitizeUrl(val: unknown): string {
  const s = String(val || '').trim().slice(0, 400);
  if (!s) return '';
  if (!SAFE_URL_RE.test(s)) throw new BadRequestError('链接必须以 http:// 或 https:// 开头');
  return s;
}

function sanitizeQrImage(val: unknown): string {
  const s = String(val || '').trim();
  if (!s) return '';
  if (s.length > 350_000) throw new BadRequestError('二维码图片数据过大，请压缩到 250KB 以内');
  if (!SAFE_DATA_IMG_RE.test(s)) throw new BadRequestError('二维码图片仅支持 PNG / JPEG / WebP Base64 Data URL');
  return s;
}

export async function logOp(
  db: DbAdapter,
  action: string,
  targetType: string,
  targetId: string,
  detail: Record<string, unknown> = {},
  actor = 'platform',
  scope = 'platform',
  familyId = '',
  ip = '',
) {
  await db.run(
    `INSERT INTO ops_logs (scope, family_id, actor, action, target_type, target_id, ip, detail_json, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      scope,
      familyId,
      String(actor || '').slice(0, 40),
      String(action || '').slice(0, 80),
      String(targetType || '').slice(0, 40),
      String(targetId || '').slice(0, 80),
      String(ip || '').slice(0, 64),
      JSON.stringify(detail).slice(0, 2000),
      nowIso(),
    ],
  );
}

export async function listOpsLogs(
  db: DbAdapter,
  opts: { limit?: number; actionPrefix?: string; scope?: string } = {},
) {
  const clauses: string[] = [];
  const params: unknown[] = [];
  if (opts.actionPrefix) {
    clauses.push('action LIKE ?');
    params.push(`${opts.actionPrefix}%`);
  }
  if (opts.scope) {
    clauses.push('scope = ?');
    params.push(opts.scope);
  }
  params.push(Math.max(1, Math.min(300, opts.limit ?? 100)));
  let sql = 'SELECT * FROM ops_logs';
  if (clauses.length > 0) sql += ` WHERE ${clauses.join(' AND ')}`;
  sql += ' ORDER BY id DESC LIMIT ?';
  const rows = await db.all<Record<string, unknown>>(sql, params);
  return rows.map((r) => ({ ...r, detail: jsonLoad<Record<string, unknown>>(r.detail_json, {}) }));
}

// ==================== Site Settings ====================

export async function getPublicSiteSettings(db: DbAdapter) {
  const out: Record<string, Record<string, unknown>> = {
    site_profile: { ...DEFAULT_SITE_SETTINGS.site_profile },
    donation: { ...DEFAULT_SITE_SETTINGS.donation },
    registration: { ...DEFAULT_SITE_SETTINGS.registration },
  };
  const rows = await db.all<{ key: string; value_json: string }>(
    "SELECT key, value_json FROM site_settings WHERE key IN ('site_profile', 'donation', 'registration')",
  );
  for (const r of rows) {
    if (r.key in out) {
      out[r.key] = { ...out[r.key], ...jsonLoad<Record<string, unknown>>(r.value_json, {}) };
    }
  }
  return out;
}

export async function getPlatformSettings(db: DbAdapter) {
  const out: Record<string, Record<string, unknown>> = {};
  for (const [k, v] of Object.entries(DEFAULT_SITE_SETTINGS)) {
    if (k === 'platform_agent_api') continue;
    out[k] = { ...v };
  }
  const rows = await db.all<{ key: string; value_json: string }>('SELECT key, value_json FROM site_settings');
  for (const r of rows) {
    if (r.key in out) {
      out[r.key] = { ...out[r.key], ...jsonLoad<Record<string, unknown>>(r.value_json, {}) };
    }
  }
  if (out.smtp) {
    const hasPw = Boolean(out.smtp.password);
    out.smtp.has_password = hasPw;
    out.smtp.password = hasPw ? '***已设置***' : '';
  }
  return out;
}

export async function updateSiteSettings(
  db: DbAdapter,
  payload: Record<string, unknown>,
  opts: { actor?: string; ip?: string } = {},
) {
  const stamp = nowIso();
  const curAll = await db.all<{ key: string; value_json: string }>('SELECT key, value_json FROM site_settings');
  const curMap = new Map(curAll.map((r) => [r.key, jsonLoad<Record<string, unknown>>(r.value_json, {})]));

  const saveKey = async (key: string, merged: Record<string, unknown>) => {
    await db.run(
      `INSERT INTO site_settings (key, value_json, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json, updated_at=excluded.updated_at`,
      [key, JSON.stringify(merged), stamp],
    );
  };

  if (payload.site_profile && typeof payload.site_profile === 'object') {
    const sp = payload.site_profile as Record<string, unknown>;
    const cur = { ...DEFAULT_SITE_SETTINGS.site_profile, ...(curMap.get('site_profile') ?? {}) };
    await saveKey('site_profile', {
      site_title: String(sp.site_title ?? cur.site_title).trim().slice(0, 60) || '慢慢学院',
      tagline: String(sp.tagline ?? cur.tagline).trim().slice(0, 120),
      open_source_note: String(sp.open_source_note ?? cur.open_source_note).trim().slice(0, 500),
      repo_url: sp.repo_url !== undefined ? sanitizeUrl(sp.repo_url) : String(cur.repo_url || ''),
    });
    await logOp(db, 'settings.site_profile', 'site_settings', 'site_profile', {}, opts.actor || 'platform', 'platform', '', opts.ip || '');
  }

  if (payload.donation && typeof payload.donation === 'object') {
    const dn = payload.donation as Record<string, unknown>;
    const cur = { ...DEFAULT_SITE_SETTINGS.donation, ...(curMap.get('donation') ?? {}) };
    await saveKey('donation', {
      enabled: dn.enabled !== undefined ? Boolean(dn.enabled) : Boolean(cur.enabled),
      headline: String(dn.headline ?? cur.headline).trim().slice(0, 100),
      description: String(dn.description ?? cur.description).trim().slice(0, 500),
      qr_label: String(dn.qr_label ?? cur.qr_label).trim().slice(0, 100),
      donate_url: dn.donate_url !== undefined ? sanitizeUrl(dn.donate_url) : String(cur.donate_url || ''),
      qr_image_data: dn.qr_image_data !== undefined ? sanitizeQrImage(dn.qr_image_data) : String(cur.qr_image_data || ''),
      thank_you_note: String(dn.thank_you_note ?? cur.thank_you_note).trim().slice(0, 200),
    });
    await logOp(db, 'settings.donation', 'site_settings', 'donation', {}, opts.actor || 'platform', 'platform', '', opts.ip || '');
  }

  if (payload.registration && typeof payload.registration === 'object') {
    const rg = payload.registration as Record<string, unknown>;
    const cur = { ...DEFAULT_SITE_SETTINGS.registration, ...(curMap.get('registration') ?? {}) };
    const merged = {
      enabled: rg.enabled !== undefined ? Boolean(rg.enabled) : Boolean(cur.enabled),
      notice: String(rg.notice ?? cur.notice).trim().slice(0, 200),
    };
    await saveKey('registration', merged);
    await logOp(db, 'settings.registration', 'site_settings', 'registration', { enabled: merged.enabled }, opts.actor || 'platform', 'platform', '', opts.ip || '');
  }

  if (payload.smtp && typeof payload.smtp === 'object') {
    const sm = payload.smtp as Record<string, unknown>;
    const cur = { ...DEFAULT_SITE_SETTINGS.smtp, ...(curMap.get('smtp') ?? {}) };
    let pw = String(cur.password || '');
    if (sm.password !== undefined) {
      const rawPw = String(sm.password || '');
      if (rawPw && !rawPw.startsWith('***')) pw = rawPw.slice(0, 200);
    }
    const portNum = Number(sm.port ?? cur.port ?? 587);
    const port = Number.isFinite(portNum) ? Math.max(1, Math.min(65535, Math.trunc(portNum))) : 587;
    const merged = {
      enabled: sm.enabled !== undefined ? Boolean(sm.enabled) : Boolean(cur.enabled),
      host: String(sm.host ?? cur.host).trim().slice(0, 120),
      port,
      use_tls: sm.use_tls !== undefined ? Boolean(sm.use_tls) : Boolean(cur.use_tls),
      username: String(sm.username ?? cur.username).trim().slice(0, 120),
      password: pw,
      from_email: String(sm.from_email ?? cur.from_email).trim().slice(0, 120),
      from_name: String(sm.from_name ?? cur.from_name ?? '慢慢学院').trim().slice(0, 60),
    };
    await saveKey('smtp', merged);
    await logOp(db, 'settings.smtp', 'site_settings', 'smtp', { enabled: merged.enabled, host: merged.host, port }, opts.actor || 'platform', 'platform', '', opts.ip || '');
  }
  return getPlatformSettings(db);
}

// ==================== Families & Overview ====================

function formatFamilySummary(row: Record<string, unknown>, maskContact = true) {
  const email = String(row.email || '');
  const phone = String(row.phone || '');
  return {
    id: String(row.id),
    name: String(row.name),
    email: maskContact ? maskEmail(email) : email,
    phone: maskContact ? maskPhone(phone) : phone,
    guardian_name: String(row.guardian_name || '爸爸妈妈'),
    is_claimed: Boolean(row.is_claimed),
    status: String(row.status || 'active'),
    last_login_at: String(row.last_login_at || ''),
    created_at: String(row.created_at || ''),
    updated_at: String(row.updated_at || ''),
  };
}

export async function listFamiliesMasked(
  db: DbAdapter,
  search = '',
  status = '',
  opts: { maskContact?: boolean; includeIntegrationStatus?: boolean } = {},
) {
  const maskContact = opts.maskContact ?? true;
  const q = String(search || '').trim().toLowerCase();
  const clauses: string[] = [];
  const params: unknown[] = [];
  if ((VALID_FAMILY_STATUSES as readonly string[]).includes(status.trim())) {
    clauses.push("COALESCE(status, 'active') = ?");
    params.push(status.trim());
  }
  if (q) {
    const like = `%${q}%`;
    if (maskContact) {
      clauses.push('(name_norm LIKE ? OR id LIKE ? OR guardian_name LIKE ?)');
      params.push(like, like, like);
    } else {
      clauses.push('(name_norm LIKE ? OR id LIKE ? OR guardian_name LIKE ? OR LOWER(email) LIKE ? OR phone LIKE ?)');
      params.push(like, like, like, like, like);
    }
  }
  // Only the admin list needs these states. Never select integration credentials.
  let sql = opts.includeIntegrationStatus ? `
    SELECT f.*,
      CASE
        WHEN i.family_id IS NULL THEN 'unconfigured'
        WHEN i.agent_enabled = 0 THEN 'disabled'
        WHEN i.agent_token_hash = '' THEN 'pending_token'
        ELSE 'enabled'
      END AS agent_api_status,
      CASE
        WHEN rtrim(trim(i.llm_base_url), '/') <> '' AND trim(i.llm_model) <> '' THEN 'configured'
        WHEN trim(i.llm_base_url) <> '' OR trim(i.llm_model) <> '' THEN 'incomplete'
        ELSE 'unconfigured'
      END AS llm_status
    FROM families f LEFT JOIN family_integrations i ON i.family_id = f.id`
    : 'SELECT * FROM families';
  if (clauses.length > 0) sql += ` WHERE ${clauses.join(' AND ')}`;
  sql += ' ORDER BY created_at DESC';
  const rows = await db.all<Record<string, unknown>>(sql, params);
  const out: Array<Record<string, unknown>> = [];
  for (const r of rows) {
    const fd = formatFamilySummary(r, maskContact) as Record<string, unknown>;
    if (opts.includeIntegrationStatus) {
      fd.agent_api_status = r.agent_api_status;
      fd.llm_status = r.llm_status;
    }
    const fid = String(fd.id);
    const lc = await db.first<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM learners WHERE COALESCE(family_id, 'default_family') = ? AND COALESCE(archived, 0) = 0", [fid]);
    const ac = await db.first<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM attempts WHERE learner_id IN (SELECT id FROM learners WHERE COALESCE(family_id, 'default_family') = ?)", [fid]);
    const ec = await db.first<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM activity_events WHERE COALESCE(family_id, 'default_family') = ?", [fid]);
    const fc = await db.first<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM feedback_threads WHERE COALESCE(family_id, 'default_family') = ?", [fid]);
    fd.learners_count = Number(lc?.cnt ?? 0);
    fd.attempts_count = Number(ac?.cnt ?? 0);
    fd.events_count = Number(ec?.cnt ?? 0);
    fd.feedback_count = Number(fc?.cnt ?? 0);
    out.push(fd);
  }
  return out;
}

export async function listFamilyLearnersWithStats(db: DbAdapter, familyId: string) {
  const fid = String(familyId || '').trim();
  if (!fid) throw new BadRequestError('必须指定 family_id');
  const fam = await db.first<{ id: string }>('SELECT id FROM families WHERE id = ?', [fid]);
  if (!fam) throw new BadRequestError('未找到该家庭');

  const learners = await db.all<Record<string, unknown>>(
    `SELECT id, name, role, age_stage, experience_mode, birth_ym, grade,
            visual_style, companion, daily_goal_min, archived, created_at, updated_at
     FROM learners
     WHERE COALESCE(family_id, 'default_family') = ?
     ORDER BY COALESCE(sort_order, 10) ASC, is_primary DESC, id ASC`,
    [fid],
  );
  if (!learners.length) return [];

  const lids = learners.map((l) => String(l.id));
  const ph = lids.map(() => '?').join(',');
  // Match the seven Shanghai calendar dates on the family dashboard.
  const cutoff7d = recentDateStrs(7)[0];

  // Load the opened family once. Count practice and replay stars from the same rows.
  const attRows = await db.all<{
    learner_id: string;
    id: number;
    module: string;
    item_key: string;
    is_correct: number;
    independence: string;
    created_at: string;
  }>(
    `SELECT learner_id, id, module, item_key, is_correct, independence, created_at
     FROM attempts WHERE learner_id IN (${ph}) ORDER BY learner_id, created_at, id`,
    lids,
  );
  const attemptsByLearner = new Map(lids.map(id => [id, [] as typeof attRows]));
  for (const row of attRows) attemptsByLearner.get(row.learner_id)?.push(row);
  const islands = await getCmsIslands(db, true);
  const stages = await listCmsStages(db, false);

  const evtRows = await db.all<{
    learner_id: string;
    events_count: number;
    last_event_at: string | null;
  }>(
    `SELECT learner_id,
            COUNT(*) AS events_count,
            MAX(created_at) AS last_event_at
     FROM activity_events
     WHERE learner_id IN (${ph})
     GROUP BY learner_id`,
    lids,
  );

  const evtMap = new Map(evtRows.map((r) => [String(r.learner_id), r]));

  return learners.map((lr) => {
    const lid = String(lr.id);
    const attempts = attemptsByLearner.get(lid) || [];
    const evt = evtMap.get(lid);
    const attemptsCount = attempts.length;
    let correctCount = 0, independentCount = 0, recentCount = 0;
    const activeDays = new Set<string>();
    for (const row of attempts) {
      if (row.is_correct === 1) correctCount++;
      if (row.independence === 'independent') independentCount++;
      if (row.created_at >= cutoff7d) recentCount++;
      activeDays.add(row.created_at.slice(0, 10));
    }
    const ageStage = String(lr.age_stage || '').trim() ||
      recommendAgeStage(String(lr.birth_ym || ''), String(lr.experience_mode || 'islands'), String(lr.grade || ''));
    const progress = lr.role === 'guardian' ? null : computeEffectiveTotalStars(attempts, islands, stages, ageStage);
    const lastAtt = attempts.at(-1)?.created_at || '';
    const lastEvt = String(evt?.last_event_at || '');
    const lastActive = lastAtt && lastEvt ? (lastAtt >= lastEvt ? lastAtt : lastEvt) : (lastAtt || lastEvt);
    return {
      id: lid,
      name: String(lr.name || ''),
      role: String(lr.role || 'child'),
      age_stage: ageStage,
      level: progress?.level ?? null,
      total_stars: progress?.total_stars ?? null,
      experience_mode: String(lr.experience_mode || 'islands'),
      birth_ym: String(lr.birth_ym || ''),
      grade: String(lr.grade || ''),
      visual_style: String(lr.visual_style || 'storybook'),
      companion: String(lr.companion || 'truck'),
      daily_goal_min: Number(lr.daily_goal_min ?? 15),
      archived: Boolean(lr.archived),
      attempts_count: attemptsCount,
      correct_count: correctCount,
      accuracy_rate: attemptsCount > 0 ? Math.round((correctCount / attemptsCount) * 100) : null,
      independent_count: independentCount,
      independence_rate: attemptsCount > 0 ? Math.round((independentCount / attemptsCount) * 100) : null,
      recent_7d_attempts: recentCount,
      active_days: activeDays.size,
      events_count: Number(evt?.events_count ?? 0),
      last_active_at: lastActive,
    };
  });
}

export async function setFamilyStatus(
  db: DbAdapter,
  familyId: string,
  status: string,
  opts: { actor?: string; ip?: string } = {},
) {
  const fid = String(familyId || '').trim();
  const st = String(status || '').trim();
  if (!(VALID_FAMILY_STATUSES as readonly string[]).includes(st)) {
    throw new BadRequestError('status 必须是 active 或 disabled');
  }
  const row = await db.first<Record<string, unknown>>('SELECT * FROM families WHERE id = ?', [fid]);
  if (!row) throw new BadRequestError('未找到该家庭');
  await db.run('UPDATE families SET status = ?, updated_at = ? WHERE id = ?', [st, nowIso(), fid]);
  const revoked = st === 'disabled' ? await revokeFamilySessions(db, fid) : 0;
  await logOp(db, 'platform.family.status', 'family', fid, { status: st, revoked_sessions: revoked }, opts.actor || 'platform', 'platform', fid, opts.ip || '');
  const updated = await db.first<Record<string, unknown>>('SELECT * FROM families WHERE id = ?', [fid]);
  return { ...formatFamilySummary(updated ?? row, false), revoked_sessions: revoked };
}

export async function getPlatformOverview(db: DbAdapter, lanUrls?: LanUrls) {
  const cnt = async (sql: string) => Number((await db.first<{ cnt: number }>(sql))?.cnt ?? 0);
  return {
    settings: await getPlatformSettings(db),
    counts: {
      families: await cnt('SELECT COUNT(*) AS cnt FROM families'),
      active_families: await cnt("SELECT COUNT(*) AS cnt FROM families WHERE COALESCE(status, 'active') = 'active'"),
      learners: await cnt('SELECT COUNT(*) AS cnt FROM learners WHERE COALESCE(archived, 0) = 0'),
      attempts: await cnt('SELECT COUNT(*) AS cnt FROM attempts'),
      events: await cnt('SELECT COUNT(*) AS cnt FROM activity_events'),
      open_feedback: await cnt("SELECT COUNT(*) AS cnt FROM feedback_threads WHERE status = 'open'"),
      total_feedback: await cnt('SELECT COUNT(*) AS cnt FROM feedback_threads'),
      outbox_sent: await cnt("SELECT COUNT(*) AS cnt FROM email_outbox WHERE status = 'sent'"),
      outbox_skipped: await cnt("SELECT COUNT(*) AS cnt FROM email_outbox WHERE status = 'skipped'"),
      outbox_failed: await cnt("SELECT COUNT(*) AS cnt FROM email_outbox WHERE status = 'failed'"),
      stages: await cnt('SELECT COUNT(*) AS cnt FROM cms_stages'),
      islands: await cnt('SELECT COUNT(*) AS cnt FROM cms_islands'),
      nodes: await cnt('SELECT COUNT(*) AS cnt FROM cms_nodes'),
      custom_items: await cnt('SELECT COUNT(*) AS cnt FROM cms_items'),
    },
    lan_urls: lanUrls ?? defaultLanUrls(),
  };
}

export async function updateFeedbackStatus(
  db: DbAdapter,
  threadId: number,
  status: string,
  opts: { actor?: string; ip?: string } = {},
) {
  if (!(VALID_FEEDBACK_STATUSES as readonly string[]).includes(status)) {
    throw new BadRequestError('无效的留言状态');
  }
  const existing = await db.first<Record<string, unknown>>('SELECT * FROM feedback_threads WHERE id = ?', [threadId]);
  if (!existing) throw new BadRequestError('未找到该留言主题');
  await db.run('UPDATE feedback_threads SET status = ?, updated_at = ? WHERE id = ?', [status, nowIso(), threadId]);
  await logOp(db, 'feedback.status', 'feedback_thread', String(threadId), { status }, opts.actor || 'platform', 'platform', String(existing.family_id || ''), opts.ip || '');
  const { listFeedbackThreads } = await import('./family');
  const list = await listFeedbackThreads(db, { maskFamilyEmail: true });
  return list.find((t) => Number(t.id) === threadId) ?? null;
}

// ==================== CMS: Stages / Islands / Nodes / Items ====================

export async function listCmsStages(db: DbAdapter, includeDisabled = false) {
  const sql = includeDisabled
    ? 'SELECT * FROM cms_stages ORDER BY sort_order ASC, id ASC'
    : 'SELECT * FROM cms_stages WHERE enabled = 1 ORDER BY sort_order ASC, id ASC';
  const rows = await db.all<Record<string, unknown>>(sql);
  return rows.map((r) => ({ ...r, enabled: Boolean(r.enabled) }));
}

export async function getCmsStage(db: DbAdapter, stageId: string): Promise<Record<string, unknown>> {
  const row = await db.first<Record<string, unknown>>('SELECT * FROM cms_stages WHERE id = ?', [stageId]);
  if (row) return { ...row, enabled: Boolean(row.enabled) };
  return { ...getAgeStage(stageId), enabled: true };
}

export async function upsertStage(db: DbAdapter, payload: Record<string, unknown>, actor = 'platform') {
  const id = String(payload.id || '').trim();
  if (!ID_RE.test(id)) throw new BadRequestError('阶段 ID 格式无效');
  const code = String(payload.code || id.slice(0, 4).toUpperCase()).trim().slice(0, 12);
  const name = String(payload.name || '').trim().slice(0, 40);
  if (!name) throw new BadRequestError('阶段名称不能为空');
  const ageLabel = String(payload.age_label || '').trim().slice(0, 30);
  const uiMode = String(payload.ui_mode || 'islands') === 'toybox' ? 'toybox' : 'islands';
  const workMin = Math.max(5, Math.min(60, Math.trunc(Number(payload.default_work_min ?? 15) || 15)));
  const breakMin = Math.max(1, Math.min(30, Math.trunc(Number(payload.default_break_min ?? 5) || 5)));
  const dailyGoal = Math.max(5, Math.min(120, Math.trunc(Number(payload.default_daily_goal_min ?? 15) || 15)));
  const icon = String(payload.icon || '🌱').trim().slice(0, 16);
  const color = COLOR_RE.test(String(payload.color || '')) ? String(payload.color) : '#0ea5e9';
  const stdRef = String(payload.standard_ref || '').trim().slice(0, 100);
  const summary = String(payload.summary || '').trim().slice(0, 300);
  const sortOrder = Math.max(0, Math.min(999, Math.trunc(Number(payload.sort_order ?? 10) || 10)));
  const enabled = payload.enabled === undefined ? 1 : (payload.enabled ? 1 : 0);
  const stamp = nowIso();
  await db.run(
    `INSERT INTO cms_stages (
       id, code, name, age_label, ui_mode, default_work_min, default_break_min,
       default_daily_goal_min, icon, color, standard_ref, summary, sort_order, enabled, updated_at
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       code=excluded.code, name=excluded.name, age_label=excluded.age_label,
       ui_mode=excluded.ui_mode, default_work_min=excluded.default_work_min,
       default_break_min=excluded.default_break_min, default_daily_goal_min=excluded.default_daily_goal_min,
       icon=excluded.icon, color=excluded.color, standard_ref=excluded.standard_ref,
       summary=excluded.summary, sort_order=excluded.sort_order, enabled=excluded.enabled, updated_at=excluded.updated_at`,
    [id, code, name, ageLabel, uiMode, workMin, breakMin, dailyGoal, icon, color, stdRef, summary, sortOrder, enabled, stamp],
  );
  await logOp(db, 'stage.upsert', 'cms_stage', id, { code, name }, actor);
  return getCmsStage(db, id);
}

export async function deleteStage(db: DbAdapter, stageId: string, actor = 'platform') {
  const id = String(stageId || '').trim();
  if (!id) throw new BadRequestError('阶段 ID 不能为空');
  const res = await db.run('DELETE FROM cms_stages WHERE id = ?', [id]);
  if (res.changes === 0) throw new BadRequestError('未找到该阶段');
  await logOp(db, 'stage.delete', 'cms_stage', id, {}, actor);
  return { deleted_stage: id };
}

export async function getCmsIslands(db: DbAdapter, includeDisabled = false): Promise<Array<Record<string, unknown>>> {
  const islSql = includeDisabled
    ? 'SELECT * FROM cms_islands ORDER BY sort_order ASC, id ASC'
    : 'SELECT * FROM cms_islands WHERE enabled = 1 ORDER BY sort_order ASC, id ASC';
  const ndSql = includeDisabled
    ? 'SELECT * FROM cms_nodes ORDER BY sort_order ASC, id ASC'
    : 'SELECT * FROM cms_nodes WHERE enabled = 1 ORDER BY sort_order ASC, id ASC';
  const islands = await db.all<Record<string, unknown>>(islSql);
  const nodes = await db.all<Record<string, unknown>>(ndSql);

  const nodesByIsland = new Map<string, Array<Record<string, unknown>>>();
  for (const n of nodes) {
    const cfg = jsonLoad<Record<string, unknown>>(n.config_json, {});
    const item = {
      id: String(n.id),
      island_id: String(n.island_id),
      section: String(n.section_id || ''),
      module: String(n.module || ''),
      title: String(n.title || ''),
      icon: String(n.icon || '⭐'),
      preview: String(n.preview || ''),
      x: Number(n.x ?? 50),
      y: Number(n.y ?? 50),
      sort_order: Number(n.sort_order ?? 10),
      session_size: Number(n.session_size ?? 0),
      is_boss: Boolean(n.is_boss),
      game_type: String(n.game_type || ''),
      requires: jsonLoad<Record<string, unknown>>(n.requires_json, {}),
      item_keys: jsonLoad<string[]>(n.item_keys_json, []),
      enabled: Boolean(n.enabled),
      config: cfg,
      age_stages: Array.isArray(cfg.age_stages) ? cfg.age_stages : [],
      updated_at: String(n.updated_at || ''),
    };
    const arr = nodesByIsland.get(item.island_id) ?? [];
    arr.push(item);
    nodesByIsland.set(item.island_id, arr);
  }

  return islands.map((i) => {
    const id = String(i.id);
    const cfg = jsonLoad<Record<string, unknown>>(i.config_json, {});
    return {
      id,
      title: String(i.title || ''),
      subtitle: String(i.subtitle || ''),
      icon: String(i.icon || '🏝️'),
      color: String(i.color || '#0ea5e9'),
      x: Number(i.x ?? 50),
      y: Number(i.y ?? 50),
      sort_order: Number(i.sort_order ?? 10),
      enabled: Boolean(i.enabled),
      sections: jsonLoad<Array<Record<string, unknown>>>(i.sections_json, []),
      config: cfg,
      age_stages: Array.isArray(cfg.age_stages) ? cfg.age_stages : [],
      nodes: nodesByIsland.get(id) ?? [],
      updated_at: String(i.updated_at || ''),
    };
  });
}

function rebalanceWaveNodes(nodes: Array<Record<string, unknown>>) {
  const count = nodes.length;
  if (count === 0) return nodes;
  return nodes.map((nd, i) => ({
    ...nd,
    x: count === 1 ? 50 : Math.round((14 + (72 * i) / (count - 1)) * 10) / 10,
    y: count === 1 ? 50 : (i % 2 === 0 ? 60 : 38),
  }));
}

export function filterIslandsForStage(
  islands: Array<Record<string, unknown>>,
  ageStage: string,
): Array<Record<string, unknown>> {
  const stage = String(ageStage || '').trim() || 'primary_low_6_8';
  const nonGames: Array<{ isl: Record<string, unknown>; origCount: number; nodes: Array<Record<string, unknown>> }> = [];
  const gamesCandidates: Array<{ isl: Record<string, unknown>; origCount: number; nodes: Array<Record<string, unknown>> }> = [];
  const visibleNodeIds = new Set<string>();

  for (const isl of islands) {
    const islCfg = (isl.config && typeof isl.config === 'object' ? isl.config : {}) as Record<string, unknown>;
    const hasIslStages = 'age_stages' in islCfg;
    const islStages = (hasIslStages ? islCfg.age_stages : isl.age_stages) as string[] | undefined;
    if (!Array.isArray(islStages) || !islStages.includes(stage)) {
      continue;
    }
    const rawNodes = (Array.isArray(isl.nodes) ? isl.nodes : []) as Array<Record<string, unknown>>;
    const keptNodes: Array<Record<string, unknown>> = [];
    for (const nd of rawNodes) {
      const ndCfg = (nd.config && typeof nd.config === 'object' ? nd.config : {}) as Record<string, unknown>;
      const hasNdStages = 'age_stages' in ndCfg;
      const ndStages = (hasNdStages ? ndCfg.age_stages : nd.age_stages) as string[] | undefined;
      if (!Array.isArray(ndStages) || !ndStages.includes(stage)) {
        continue;
      }
      keptNodes.push({ ...nd });
    }
    if (keptNodes.length === 0) continue;
    if (isl.id === 'games') {
      gamesCandidates.push({ isl, origCount: rawNodes.length, nodes: keptNodes });
    } else {
      for (const n of keptNodes) visibleNodeIds.add(String(n.id || ''));
      nonGames.push({ isl, origCount: rawNodes.length, nodes: keptNodes });
    }
  }

  const out: Array<Record<string, unknown>> = [];
  for (const entry of [...nonGames, ...gamesCandidates]) {
    let nodes = entry.nodes;
    if (entry.isl.id === 'games') {
      nodes = nodes.filter((nd) => {
        const req = nd.requires as Record<string, unknown> | undefined;
        if (!req?.node_id) return true;
        return visibleNodeIds.has(String(req.node_id));
      });
      if (nodes.length === 0) continue;
    }
    const sections = entry.isl.sections;
    if (Array.isArray(sections) && sections.length > 0) {
      const origNodes = (Array.isArray(entry.isl.nodes) ? entry.isl.nodes : []) as Array<Record<string, unknown>>;
      const origBySec = new Map<string, number>();
      for (const ond of origNodes) {
        const s = String(ond.section || '');
        origBySec.set(s, (origBySec.get(s) ?? 0) + 1);
      }
      const rebuilt: Array<Record<string, unknown>> = [];
      const keptSections: Array<Record<string, unknown>> = [];
      for (const sec of sections as Array<Record<string, unknown>>) {
        const sid = String(sec.id || '');
        let sNodes = nodes.filter((n) => String(n.section || '') === sid);
        if (sNodes.length === 0) continue;
        if (sNodes.length < (origBySec.get(sid) ?? sNodes.length)) {
          sNodes = rebalanceWaveNodes(sNodes);
        }
        rebuilt.push(...sNodes);
        keptSections.push(sec);
      }
      if (rebuilt.length === 0) continue;
      out.push({ ...entry.isl, nodes: rebuilt, sections: keptSections });
    } else {
      if (nodes.length < entry.origCount) nodes = rebalanceWaveNodes(nodes);
      out.push({ ...entry.isl, nodes });
    }
  }
  return out;
}

export async function upsertIsland(db: DbAdapter, payload: Record<string, unknown>, actor = 'platform') {
  const id = String(payload.id || '').trim() || `isl_${Date.now() % 1_000_000}`;
  if (!ID_RE.test(id)) throw new BadRequestError('岛屿 ID 格式无效');
  const title = String(payload.title || '').trim().slice(0, 40);
  if (!title) throw new BadRequestError('岛屿名称不能为空');
  const existing = await db.first<Record<string, unknown>>('SELECT * FROM cms_islands WHERE id = ?', [id]);
  const existingCfg = existing ? jsonLoad<Record<string, unknown>>(existing.config_json, {}) : {};
  const finalCfg = payload.config && typeof payload.config === 'object'
    ? { ...(payload.config as Record<string, unknown>) }
    : { ...existingCfg };
  if (Array.isArray(payload.age_stages)) {
    finalCfg.age_stages = payload.age_stages.map((s) => String(s).trim()).filter(Boolean);
  }
  const sections = Array.isArray(payload.sections)
    ? payload.sections
    : (existing ? jsonLoad<unknown[]>(existing.sections_json, []) : []);
  const color = COLOR_RE.test(String(payload.color || '')) ? String(payload.color) : String(existing?.color || '#0ea5e9');
  const stamp = nowIso();
  await db.run(
    `INSERT INTO cms_islands (id, title, subtitle, icon, color, x, y, sort_order, enabled, sections_json, config_json, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       title=excluded.title, subtitle=excluded.subtitle, icon=excluded.icon, color=excluded.color,
       x=excluded.x, y=excluded.y, sort_order=excluded.sort_order, enabled=excluded.enabled,
       sections_json=excluded.sections_json, config_json=excluded.config_json, updated_at=excluded.updated_at`,
    [
      id,
      title,
      String(payload.subtitle ?? existing?.subtitle ?? '').trim().slice(0, 80),
      String(payload.icon ?? existing?.icon ?? '🏝️').trim().slice(0, 16),
      color,
      Number(payload.x ?? existing?.x ?? 50),
      Number(payload.y ?? existing?.y ?? 50),
      Math.trunc(Number(payload.sort_order ?? existing?.sort_order ?? 10) || 10),
      payload.enabled !== undefined ? (payload.enabled ? 1 : 0) : (existing ? Number(existing.enabled) : 1),
      JSON.stringify(sections),
      JSON.stringify(finalCfg),
      stamp,
    ],
  );
  await logOp(db, 'island.upsert', 'cms_island', id, { title }, actor);
  const all = await getCmsIslands(db, true);
  return all.find((i) => i.id === id) ?? { id, title };
}

export async function deleteIsland(db: DbAdapter, islandId: string, actor = 'platform') {
  const id = String(islandId || '').trim();
  if (!id) throw new BadRequestError('island_id 不能为空');
  await db.run('DELETE FROM cms_nodes WHERE island_id = ?', [id]);
  const res = await db.run('DELETE FROM cms_islands WHERE id = ?', [id]);
  if (res.changes === 0) throw new BadRequestError('未找到该岛屿');
  await logOp(db, 'island.delete', 'cms_island', id, {}, actor);
  return { deleted_island: id };
}

export async function upsertNode(db: DbAdapter, payload: Record<string, unknown>, actor = 'platform') {
  const islandId = String(payload.island_id || '').trim();
  if (!islandId) throw new BadRequestError('必须指定 island_id');
  const id = String(payload.id || '').trim() || `nd_${Date.now() % 1_000_000}`;
  if (!ID_RE.test(id)) throw new BadRequestError('关卡 ID 格式无效');
  const title = String(payload.title || '').trim().slice(0, 60);
  if (!title) throw new BadRequestError('关卡名称不能为空');
  const existing = await db.first<Record<string, unknown>>('SELECT * FROM cms_nodes WHERE id = ?', [id]);
  const existingCfg = existing ? jsonLoad<Record<string, unknown>>(existing.config_json, {}) : {};
  const finalCfg = payload.config && typeof payload.config === 'object'
    ? { ...(payload.config as Record<string, unknown>) }
    : { ...existingCfg };
  if (Array.isArray(payload.age_stages)) {
    finalCfg.age_stages = payload.age_stages.map((s) => String(s).trim()).filter(Boolean);
  }
  const requires = payload.requires && typeof payload.requires === 'object'
    ? payload.requires
    : (existing ? jsonLoad<Record<string, unknown>>(existing.requires_json, {}) : {});
  const itemKeys = Array.isArray(payload.item_keys)
    ? payload.item_keys.map(String)
    : (existing ? jsonLoad<string[]>(existing.item_keys_json, []) : []);
  const stamp = nowIso();
  await db.run(
    `INSERT INTO cms_nodes (
       id, island_id, section_id, module, title, icon, preview, x, y,
       sort_order, session_size, is_boss, game_type, requires_json, item_keys_json,
       enabled, config_json, updated_at
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       island_id=excluded.island_id, section_id=excluded.section_id, module=excluded.module,
       title=excluded.title, icon=excluded.icon, preview=excluded.preview,
       x=excluded.x, y=excluded.y, sort_order=excluded.sort_order,
       session_size=excluded.session_size, is_boss=excluded.is_boss,
       game_type=excluded.game_type, requires_json=excluded.requires_json,
       item_keys_json=excluded.item_keys_json, enabled=excluded.enabled,
       config_json=excluded.config_json, updated_at=excluded.updated_at`,
    [
      id,
      islandId,
      String(payload.section ?? payload.section_id ?? existing?.section_id ?? '').trim(),
      String(payload.module ?? existing?.module ?? 'custom').trim(),
      title,
      String(payload.icon ?? existing?.icon ?? '⭐').trim().slice(0, 16),
      String(payload.preview ?? existing?.preview ?? '').trim().slice(0, 80),
      Number(payload.x ?? existing?.x ?? 50),
      Number(payload.y ?? existing?.y ?? 50),
      Math.trunc(Number(payload.sort_order ?? existing?.sort_order ?? 10) || 10),
      Math.trunc(Number(payload.session_size ?? existing?.session_size ?? 0) || 0),
      payload.is_boss !== undefined ? (payload.is_boss ? 1 : 0) : (existing ? Number(existing.is_boss) : 0),
      String(payload.game_type ?? existing?.game_type ?? '').trim(),
      JSON.stringify(requires),
      JSON.stringify(itemKeys),
      payload.enabled !== undefined ? (payload.enabled ? 1 : 0) : (existing ? Number(existing.enabled) : 1),
      JSON.stringify(finalCfg),
      stamp,
    ],
  );
  await logOp(db, 'node.upsert', 'cms_node', id, { island_id: islandId, title }, actor);
  const allIslands = await getCmsIslands(db, true);
  for (const i of allIslands) {
    const found = (i.nodes as Array<Record<string, unknown>>).find((n) => n.id === id);
    if (found) return found;
  }
  return { id, island_id: islandId, title };
}

export async function deleteNode(db: DbAdapter, nodeId: string, actor = 'platform') {
  const id = String(nodeId || '').trim();
  if (!id) throw new BadRequestError('node_id 不能为空');
  const res = await db.run('DELETE FROM cms_nodes WHERE id = ?', [id]);
  if (res.changes === 0) throw new BadRequestError('未找到该关卡');
  await logOp(db, 'node.delete', 'cms_node', id, {}, actor);
  return { deleted_node: id };
}

export async function listCmsItems(
  db: DbAdapter,
  opts: { module?: string; includeDisabled?: boolean } = {},
): Promise<Array<Record<string, unknown>>> {
  const clauses: string[] = [];
  const params: unknown[] = [];
  if (opts.module) {
    clauses.push('module = ?');
    params.push(opts.module);
  }
  if (!opts.includeDisabled) clauses.push('enabled = 1');
  let sql = 'SELECT * FROM cms_items';
  if (clauses.length > 0) sql += ` WHERE ${clauses.join(' AND ')}`;
  sql += ' ORDER BY sort_order ASC, id ASC';
  const rows = await db.all<Record<string, unknown>>(sql, params);
  return rows.map((r) => ({
    id: r.id,
    module: String(r.module),
    item_key: String(r.item_key),
    key: String(r.item_key),
    title: String(r.title || ''),
    payload: jsonLoad<Record<string, unknown>>(r.payload_json, {}),
    sort_order: Number(r.sort_order ?? 10),
    enabled: Boolean(r.enabled),
    updated_at: String(r.updated_at || ''),
  }));
}

export async function upsertCmsItem(db: DbAdapter, payload: Record<string, unknown>, actor = 'platform') {
  const key = String(payload.item_key || payload.key || '').trim();
  if (!key) throw new BadRequestError('item_key 不能为空');
  const moduleName = String(payload.module || 'custom').trim();
  const title = String(payload.title || key).trim().slice(0, 120);
  const pl = payload.payload && typeof payload.payload === 'object' ? payload.payload : {};
  const sortOrder = Math.trunc(Number(payload.sort_order ?? 10) || 10);
  const enabled = payload.enabled === undefined ? 1 : (payload.enabled ? 1 : 0);
  const stamp = nowIso();
  await db.run(
    `INSERT INTO cms_items (module, item_key, title, payload_json, sort_order, enabled, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(item_key) DO UPDATE SET
       module=excluded.module, title=excluded.title, payload_json=excluded.payload_json,
       sort_order=excluded.sort_order, enabled=excluded.enabled, updated_at=excluded.updated_at`,
    [moduleName, key, title, JSON.stringify(pl), sortOrder, enabled, stamp],
  );
  await logOp(db, 'item.upsert', 'cms_item', key, { module: moduleName, title }, actor);
  const all = await listCmsItems(db, { includeDisabled: true });
  return all.find((x) => x.item_key === key) ?? { item_key: key, module: moduleName, title };
}

export async function deleteCmsItem(db: DbAdapter, itemKey: string, actor = 'platform') {
  const key = String(itemKey || '').trim();
  if (!key) throw new BadRequestError('item_key 不能为空');
  const res = await db.run('DELETE FROM cms_items WHERE item_key = ?', [key]);
  if (res.changes === 0) throw new BadRequestError('未找到该内容条目');
  await logOp(db, 'item.delete', 'cms_item', key, {}, actor);
  return { deleted_item: key };
}

export async function exportCurriculumPack(db: DbAdapter) {
  return {
    schema: 'family_edu.curriculum_pack.v1',
    exported_at: nowIso(),
    islands: await getCmsIslands(db, true),
    items: await listCmsItems(db, { includeDisabled: true }),
  };
}

export async function importCurriculumPack(db: DbAdapter, pack: Record<string, unknown>, actor = 'platform') {
  if (!pack || !Array.isArray(pack.islands)) {
    throw new BadRequestError('课程包格式无效：必须包含 islands 数组');
  }
  let islCnt = 0;
  let ndCnt = 0;
  let itCnt = 0;
  for (const isl of pack.islands as Array<Record<string, unknown>>) {
    if (!isl || typeof isl !== 'object') continue;
    const nodes = Array.isArray(isl.nodes) ? (isl.nodes as Array<Record<string, unknown>>) : [];
    const saved = await upsertIsland(db, isl, actor);
    islCnt += 1;
    for (const nd of nodes) {
      if (!nd || typeof nd !== 'object') continue;
      await upsertNode(db, { ...nd, island_id: saved.id }, actor);
      ndCnt += 1;
    }
  }
  for (const item of (Array.isArray(pack.items) ? pack.items : []) as Array<Record<string, unknown>>) {
    if (!item || typeof item !== 'object') continue;
    await upsertCmsItem(db, item, actor);
    itCnt += 1;
  }
  await logOp(db, 'pack.import', 'curriculum_pack', 'import', { islands: islCnt, nodes: ndCnt, items: itCnt }, actor);
  return { islands: islCnt, nodes: ndCnt, items: itCnt };
}

// ==================== Platform Agent Token (fep_*) & Dual-Scope Verification ====================

export async function getPlatformAgentApiConfig(db: DbAdapter) {
  const row = await db.first<{ value_json: string }>("SELECT value_json FROM site_settings WHERE key = 'platform_agent_api'");
  const cfg = row ? jsonLoad<Record<string, unknown>>(row.value_json, {}) : {};
  return {
    enabled: cfg.enabled !== false,
    has_token: Boolean(cfg.token_hash),
    token_preview: String(cfg.token_preview || ''),
  };
}

export async function updatePlatformAgentApiConfig(
  db: DbAdapter,
  payload: Record<string, unknown>,
  opts: { actor?: string; ip?: string } = {},
) {
  const row = await db.first<{ value_json: string }>("SELECT value_json FROM site_settings WHERE key = 'platform_agent_api'");
  const current = row ? jsonLoad<Record<string, unknown>>(row.value_json, {}) : {};
  let tokHash = String(current.token_hash || '');
  let tokPrev = String(current.token_preview || '');
  let newPlain = '';
  if (payload.clear_token) {
    tokHash = '';
    tokPrev = '';
  } else if (payload.regenerate_token) {
    newPlain = `fep_${randomHex(20)}`;
    tokHash = await hashToken(newPlain);
    tokPrev = tokenPreview(newPlain);
  }
  const merged = {
    enabled: payload.enabled !== undefined ? Boolean(payload.enabled) : (current.enabled !== false),
    token_hash: tokHash,
    token_preview: tokPrev,
  };
  await db.run(
    `INSERT INTO site_settings (key, value_json, updated_at) VALUES ('platform_agent_api', ?, ?)
     ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json, updated_at=excluded.updated_at`,
    [JSON.stringify(merged), nowIso()],
  );
  await logOp(db, 'platform.agent_api.update', 'site_settings', 'platform_agent_api', { enabled: merged.enabled, has_token: Boolean(tokHash) }, opts.actor || 'platform', 'platform', '', opts.ip || '');
  const res: Record<string, unknown> = await getPlatformAgentApiConfig(db);
  if (newPlain) res.new_token = newPlain;
  return res;
}

export async function verifyAgentPrincipal(
  db: DbAdapter,
  headers: Headers,
): Promise<{ ok: true; principal: { scope: 'platform' | 'family'; family_id: string | null } } | { ok: false; status: 401 | 403; error: string }> {
  const authHdr = (headers.get('authorization') || '').trim();
  const supplied = authHdr.toLowerCase().startsWith('bearer ')
    ? authHdr.slice(7).trim()
    : (headers.get('x-api-key') || '').trim();
  if (!supplied) {
    return { ok: false, status: 401, error: '缺少 Agent 访问 Token（请使用 Authorization: Bearer <token> 或 X-API-Key）' };
  }
  const supHash = await hashToken(supplied);

  // 1. Platform token (fep_*)
  const pRow = await db.first<{ value_json: string }>("SELECT value_json FROM site_settings WHERE key = 'platform_agent_api'");
  if (pRow) {
    const pCfg = jsonLoad<Record<string, unknown>>(pRow.value_json, {});
    const storedHash = String(pCfg.token_hash || '');
    if (storedHash && constantTimeEqualStr(storedHash, supHash)) {
      if (pCfg.enabled === false) return { ok: false, status: 403, error: '平台 Agent API 当前已关闭' };
      return { ok: true, principal: { scope: 'platform', family_id: null } };
    }
  }

  // 2. Family token (fef_*) — indexed lookup on idx_family_integrations_token (zero full-table scan)
  const fr = await db.first<Record<string, unknown>>(
    `SELECT fi.family_id, fi.agent_enabled, fi.agent_token_hash, COALESCE(f.status, 'active') AS fam_status
     FROM family_integrations fi
     JOIN families f ON f.id = fi.family_id
     WHERE fi.agent_token_hash = ?`,
    [supHash],
  );
  if (fr && constantTimeEqualStr(String(fr.agent_token_hash || ''), supHash)) {
    if (String(fr.fam_status || 'active') !== 'active') return { ok: false, status: 403, error: '该家庭账号已被停用' };
    if (!fr.agent_enabled) return { ok: false, status: 403, error: '该家庭 Agent API 当前已关闭' };
    return { ok: true, principal: { scope: 'family', family_id: String(fr.family_id) } };
  }

  return { ok: false, status: 401, error: '无效的 Agent 访问 Token' };
}

export function buildAgentGuide(baseUrl: string, hasToken = false, scope: 'family' | 'platform' = 'family') {
  const base = baseUrl.replace(/\/+$/, '');
  const endpoints = [
    { method: 'GET', path: '/api/agent/guide', auth: false, scope: 'public', desc: '读取本接入说明' },
    { method: 'GET', path: '/api/agent/learners', auth: true, scope: 'family', desc: '获取本家庭孩子档案列表' },
    { method: 'GET', path: '/api/agent/analysis?learner=<id>&days=7', auth: true, scope: 'family', desc: '导出本家庭孩子近 N 天学习/娱乐全过程分析包与 Prompt' },
    { method: 'GET', path: '/api/agent/coaching-reports?learner=<id>', auth: true, scope: 'family', desc: '读取本家庭已归档的 AI 辅导建议' },
    { method: 'POST', path: '/api/agent/coaching-reports', auth: true, scope: 'family', desc: '回写一份本家庭 AI 辅导建议' },
    { method: 'GET', path: '/api/agent/cms', auth: true, scope: 'family|platform', desc: '读取公共岛屿、步骤与互动条目' },
    { method: 'POST', path: '/api/agent/cms/island', auth: true, scope: 'platform', desc: '创建或更新公共岛屿（仅平台 Token）' },
    { method: 'POST', path: '/api/agent/cms/node', auth: true, scope: 'platform', desc: '创建或更新公共步骤/关卡（仅平台 Token）' },
    { method: 'POST', path: '/api/agent/cms/item', auth: true, scope: 'platform', desc: '创建或更新公共互动卡片（仅平台 Token）' },
    { method: 'GET', path: '/api/agent/feedback', auth: true, scope: 'family|platform', desc: '读取留言反馈（家庭 Token 仅限本家）' },
    { method: 'POST', path: '/api/agent/feedback/reply', auth: true, scope: 'platform', desc: '以平台身份回复家长留言（仅平台 Token）' },
  ];
  const prompt = scope === 'platform'
    ? `请接入慢慢学院【平台管理】Agent API（服务地址：${base}）。\n1. 先请求 GET ${base}/api/agent/guide 查看接口。\n2. 请求头携带 \`Authorization: Bearer <fep_平台Token>\`。\n3. 协助维护公共课程 CMS（/api/agent/cms/island|node|item）并回复留言反馈（/api/agent/feedback/reply）。`
    : `请接入我的慢慢学院【家庭专属】Agent API（服务地址：${base}）。\n1. 先请求 GET ${base}/api/agent/guide 了解全部接口和字段。\n2. 请求头携带 \`Authorization: Bearer <fef_我的家庭Token>\`（严格隔离本家数据）。\n3. 接入后帮我：读取我家孩子档案（/api/agent/learners）和近 7 天学习过程数据包（/api/agent/analysis），给出温和可落地的 15 分钟陪学建议，并 POST 回 /api/agent/coaching-reports 归档。`;
  return { base_url: base, auth_required: true, has_token: hasToken, endpoints, prompt };
}
