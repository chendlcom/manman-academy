import type { DbAdapter } from '../db/types';
import {
  constantTimeEqualStr,
  hashPassword,
  hashToken,
  randomHex,
  randomTokenUrlSafe,
  verifyPassword,
} from '../lib/crypto';
import { AuthError, BadRequestError, ConflictError, ForbiddenError } from '../lib/errors';
import { expiresInSecIso, nowIso } from '../lib/time';

export const DEFAULT_FAMILY_ID = 'default_family';
export const PLATFORM_COOKIE = 'fe_platform_sid';
export const FAMILY_COOKIE = 'fe_family_sid';
export const PLATFORM_TTL_SEC = 7 * 24 * 3600;
export const FAMILY_TTL_SEC = 30 * 24 * 3600;

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PHONE_RE = /^[0-9+\-\s()]{6,24}$/;
const USERNAME_RE = /^[a-zA-Z0-9][a-zA-Z0-9_.-]{2,31}$/;

export function normalizeName(name: string): string {
  return String(name || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

export function normalizeEmail(email: string): string {
  return String(email || '').trim().toLowerCase();
}

export function maskEmail(email: string): string {
  const em = String(email || '').trim();
  if (!em || !em.includes('@')) return '';
  const [local, domain] = em.split('@', 2);
  if (local.length <= 1) return `*@${domain}`;
  return `${local[0]}***@${domain}`;
}

export function maskPhone(phone: string): string {
  const ph = String(phone || '').trim();
  if (!ph) return '';
  if (ph.length <= 6) return '***';
  return `${ph.slice(0, 3)}****${ph.slice(-3)}`;
}

export function validatePassword(password: unknown): string {
  const pw = password === null || password === undefined ? '' : String(password);
  if (!pw.trim()) throw new BadRequestError('密码不能为空或全空白');
  if (pw.length < 6 || pw.length > 128) throw new BadRequestError('密码长度须在 6 到 128 位之间');
  return pw;
}

export function validateEmail(email: unknown): string {
  const em = normalizeEmail(String(email || ''));
  if (!em || em.length > 120 || !EMAIL_RE.test(em)) {
    throw new BadRequestError('请输入有效的邮箱地址');
  }
  return em;
}

export function validatePhone(phone: unknown): string {
  const ph = String(phone || '').trim();
  if (!ph) return '';
  if (!PHONE_RE.test(ph)) {
    throw new BadRequestError('手机号格式不正确（留空亦可）');
  }
  return ph;
}

export function validateFamilyName(name: unknown): { clean: string; norm: string } {
  const clean = String(name || '').trim().replace(/\s+/g, ' ').slice(0, 60);
  if (!clean) throw new BadRequestError('家庭名称不能为空');
  return { clean, norm: normalizeName(clean) };
}

export function validateAdminUsername(username: unknown): { clean: string; norm: string } {
  const raw = String(username || '').trim();
  if (!USERNAME_RE.test(raw)) {
    throw new BadRequestError('管理员账号需 3–32 位字母/数字/下划线/点/短横线');
  }
  return { clean: raw, norm: raw.toLowerCase() };
}

export function parseCookies(headers: Headers): Record<string, string> {
  const raw = headers.get('cookie') || '';
  if (!raw) return {};
  const out: Record<string, string> = {};
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) out[k] = v;
  }
  return out;
}

export function isHttpsRequest(headers: Headers, requestUrl?: string): boolean {
  const proto = (headers.get('x-forwarded-proto') || '').split(',')[0].trim().toLowerCase();
  if (proto === 'https') return true;
  if (requestUrl && requestUrl.startsWith('https://')) return true;
  return false;
}

export function buildCookieHeader(
  name: string,
  value: string,
  maxAgeSec: number,
  headers: Headers,
  requestUrl?: string,
): string {
  const parts = [`${name}=${value}`, 'Path=/', `Max-Age=${Math.floor(maxAgeSec)}`, 'HttpOnly', 'SameSite=Lax'];
  if (isHttpsRequest(headers, requestUrl)) parts.push('Secure');
  return parts.join('; ');
}

export function clearCookieHeader(name: string, headers: Headers, requestUrl?: string): string {
  const parts = [`${name}=`, 'Path=/', 'Max-Age=0', 'HttpOnly', 'SameSite=Lax'];
  if (isHttpsRequest(headers, requestUrl)) parts.push('Secure');
  return parts.join('; ');
}

export function checkOriginCsrf(headers: Headers, requestUrl?: string): void {
  const origin = (headers.get('origin') || '').trim();
  if (!origin) return;
  if (origin === 'null') throw new ForbiddenError('来源校验失败（拒绝 null Origin）');
  const hostHeader = (headers.get('host') || (requestUrl ? new URL(requestUrl).host : '')).trim().toLowerCase();
  try {
    const parsed = new URL(origin);
    if (!parsed.host || parsed.host.toLowerCase() !== hostHeader) {
      throw new ForbiddenError('来源校验失败（CSRF 拦截）');
    }
  } catch (err) {
    if (err instanceof ForbiddenError) throw err;
    throw new ForbiddenError('来源校验失败（CSRF 拦截）');
  }
}

export function getClientIp(headers: Headers, fallback = ''): string {
  const cfIp = (headers.get('cf-connecting-ip') || '').trim();
  if (cfIp) return cfIp.slice(0, 64);
  const xff = (headers.get('x-forwarded-for') || '').split(',')[0].trim();
  if (xff) return xff.slice(0, 64);
  return String(fallback || '').slice(0, 64);
}

export interface AdminDto {
  id: number;
  username: string;
  display_name: string;
  status: string;
  last_login_at: string;
  created_at: string;
}

export interface FamilyDto {
  id: string;
  name: string;
  email: string;
  phone: string;
  guardian_name: string;
  notes: string;
  is_claimed: boolean;
  initialized: boolean;
  has_pin: boolean;
  status: string;
  last_login_at: string;
  created_at: string;
  updated_at: string;
}

function formatAdmin(row: Record<string, unknown>): AdminDto {
  return {
    id: Number(row.id),
    username: String(row.username),
    display_name: String(row.display_name || row.username),
    status: String(row.status || 'active'),
    last_login_at: String(row.last_login_at || ''),
    created_at: String(row.created_at || ''),
  };
}

export function formatFamily(row: Record<string, unknown>): FamilyDto {
  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email || ''),
    phone: String(row.phone || ''),
    guardian_name: String(row.guardian_name || '爸爸妈妈'),
    notes: String(row.notes || ''),
    is_claimed: Boolean(row.is_claimed),
    initialized: Boolean(row.initialized),
    has_pin: Boolean(row.guardian_pin),
    status: String(row.status || 'active'),
    last_login_at: String(row.last_login_at || ''),
    created_at: String(row.created_at || ''),
    updated_at: String(row.updated_at || ''),
  };
}

async function logAuthOp(
  db: DbAdapter,
  scope: string,
  action: string,
  actor: string,
  targetType: string,
  targetId: string,
  familyId = '',
  ip = '',
  detail: Record<string, unknown> = {},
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

async function issueSession(
  db: DbAdapter,
  scope: 'platform' | 'family',
  ttlSec: number,
  opts: { adminId?: number | null; familyId?: string | null; ip?: string; userAgent?: string },
): Promise<string> {
  const raw = randomTokenUrlSafe(32);
  const tokHash = await hashToken(raw);
  const stamp = nowIso();
  const expires = expiresInSecIso(ttlSec);
  await db.run(
    `INSERT INTO auth_sessions (token_hash, scope, admin_id, family_id, expires_at, user_agent, ip, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      tokHash,
      scope,
      opts.adminId ?? null,
      opts.familyId ?? null,
      expires,
      String(opts.userAgent || '').slice(0, 200),
      String(opts.ip || '').slice(0, 64),
      stamp,
    ],
  );
  return raw;
}

export async function revokeFamilySessions(db: DbAdapter, familyId: string): Promise<number> {
  const res = await db.run("DELETE FROM auth_sessions WHERE scope = 'family' AND family_id = ?", [familyId]);
  return res.changes;
}

export async function logoutSession(db: DbAdapter, rawToken: string, expectedScope?: string): Promise<void> {
  if (!rawToken) return;
  const tokHash = await hashToken(rawToken);
  if (expectedScope) {
    await db.run('DELETE FROM auth_sessions WHERE token_hash = ? AND scope = ?', [tokHash, expectedScope]);
  } else {
    await db.run('DELETE FROM auth_sessions WHERE token_hash = ?', [tokHash]);
  }
}

// ==================== Platform Admin Auth ====================

export async function adminCount(db: DbAdapter): Promise<number> {
  const row = await db.first<{ cnt: number }>('SELECT COUNT(*) AS cnt FROM admin_users');
  return Number(row?.cnt ?? 0);
}

export async function ensureEnvAdmin(db: DbAdapter, envUser?: string, envPass?: string): Promise<boolean> {
  const u = String(envUser || '').trim();
  const p = String(envPass || '');
  if (!u || !p) return false;
  const { clean, norm } = validateAdminUsername(u);
  const pw = validatePassword(p);
  if ((await adminCount(db)) > 0) return false;
  const stamp = nowIso();
  const pwHash = await hashPassword(pw);
  try {
    await db.run(
      `INSERT INTO admin_users (username, username_norm, password_hash, display_name, status, last_login_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'active', '', ?, ?)`,
      [clean, norm, pwHash, clean, stamp, stamp],
    );
    await logAuthOp(db, 'platform', 'platform.admin.env_init', clean, 'admin_user', clean);
    return true;
  } catch {
    return false;
  }
}

export async function setupFirstAdmin(
  db: DbAdapter,
  username: string,
  password: string,
  displayName = '',
  ip = '',
  userAgent = '',
): Promise<{ admin: AdminDto; token: string }> {
  const { clean, norm } = validateAdminUsername(username);
  const pw = validatePassword(password);
  const disp = String(displayName || clean).trim().slice(0, 40) || clean;
  if ((await adminCount(db)) > 0) {
    throw new ForbiddenError('平台管理员已初始化，不能重复创建');
  }
  const stamp = nowIso();
  const pwHash = await hashPassword(pw);
  const res = await db.run(
    `INSERT INTO admin_users (username, username_norm, password_hash, display_name, status, last_login_at, created_at, updated_at)
     VALUES (?, ?, ?, ?, 'active', ?, ?, ?)`,
    [clean, norm, pwHash, disp, stamp, stamp, stamp],
  );
  // Double-check against concurrent first-setup race
  if ((await adminCount(db)) > 1) {
    if (res.lastRowId !== null) {
      await db.run('DELETE FROM admin_users WHERE id = ?', [res.lastRowId]);
    }
    throw new ForbiddenError('平台管理员已初始化，不能重复创建');
  }
  const adminId = Number(res.lastRowId);
  const token = await issueSession(db, 'platform', PLATFORM_TTL_SEC, { adminId, ip, userAgent });
  await logAuthOp(db, 'platform', 'platform.admin.setup', clean, 'admin_user', String(adminId), '', ip);
  const row = await db.first<Record<string, unknown>>('SELECT * FROM admin_users WHERE id = ?', [adminId]);
  if (!row) throw new Error('管理员创建失败');
  return { admin: formatAdmin(row), token };
}

export async function loginAdmin(
  db: DbAdapter,
  username: string,
  password: string,
  ip = '',
  userAgent = '',
): Promise<{ admin: AdminDto; token: string }> {
  const uNorm = String(username || '').trim().toLowerCase();
  const pw = String(password || '');
  if (!uNorm || !pw) throw new AuthError('请输入管理员账号和密码');
  const row = await db.first<Record<string, unknown>>('SELECT * FROM admin_users WHERE username_norm = ?', [uNorm]);
  if (!row || !(await verifyPassword(pw, String(row.password_hash || '')))) {
    throw new AuthError('管理员账号或密码错误');
  }
  if (String(row.status || 'active') !== 'active') {
    throw new ForbiddenError('该管理员账号已被停用');
  }
  const stamp = nowIso();
  await db.run('UPDATE admin_users SET last_login_at = ?, updated_at = ? WHERE id = ?', [stamp, stamp, row.id]);
  const token = await issueSession(db, 'platform', PLATFORM_TTL_SEC, {
    adminId: Number(row.id),
    ip,
    userAgent,
  });
  await logAuthOp(db, 'platform', 'platform.auth.login', String(row.username), 'admin_user', String(row.id), '', ip);
  const updated = await db.first<Record<string, unknown>>('SELECT * FROM admin_users WHERE id = ?', [row.id]);
  return { admin: formatAdmin(updated ?? row), token };
}

export async function getAdminSession(db: DbAdapter, rawToken: string): Promise<AdminDto | null> {
  if (!rawToken) return null;
  const tokHash = await hashToken(rawToken);
  const now = nowIso();
  const row = await db.first<Record<string, unknown>>(
    `SELECT a.* FROM auth_sessions s
     JOIN admin_users a ON a.id = s.admin_id
     WHERE s.token_hash = ? AND s.scope = 'platform' AND s.expires_at > ? AND COALESCE(a.status, 'active') = 'active'`,
    [tokHash, now],
  );
  return row ? formatAdmin(row) : null;
}

// ==================== Family Auth ====================

export async function isDefaultFamilyUnclaimed(db: DbAdapter): Promise<boolean> {
  const row = await db.first<Record<string, unknown>>(
    'SELECT is_claimed, password_hash, email, status FROM families WHERE id = ?',
    [DEFAULT_FAMILY_ID],
  );
  if (!row) return false;
  return (
    Number(row.is_claimed || 0) === 0 &&
    !String(row.password_hash || '').trim() &&
    !String(row.email || '').trim() &&
    String(row.status || 'active') === 'active'
  );
}

export async function checkFamilyNameAvailable(
  db: DbAdapter,
  name: string,
  excludeFamilyId?: string,
): Promise<{ available: boolean; reason?: string; name_norm?: string }> {
  const clean = String(name || '').trim().replace(/\s+/g, ' ');
  const norm = normalizeName(clean);
  if (!norm) return { available: false, reason: '请输入家庭名称' };
  const row = excludeFamilyId
    ? await db.first('SELECT id FROM families WHERE name_norm = ? AND id != ?', [norm, excludeFamilyId])
    : await db.first('SELECT id FROM families WHERE name_norm = ?', [norm]);
  if (row) return { available: false, reason: '该家庭名称已被使用，请换一个' };
  return { available: true, name_norm: norm };
}

export async function isRegistrationEnabled(db: DbAdapter): Promise<{ enabled: boolean; notice: string }> {
  const row = await db.first<{ value_json: string }>("SELECT value_json FROM site_settings WHERE key = 'registration'");
  if (!row) return { enabled: true, notice: '' };
  try {
    const data = JSON.parse(row.value_json || '{}') as Record<string, unknown>;
    return { enabled: data.enabled !== false, notice: String(data.notice || '') };
  } catch {
    return { enabled: true, notice: '' };
  }
}

const STAGE_META_MAP: Record<string, { mode: string; note: string; goal: number }> = {
  sprout_1_3: { mode: 'toybox', note: 'S1 萌芽感官', goal: 10 },
  preschool_3_6: { mode: 'islands', note: 'S2 启蒙乐园', goal: 15 },
  primary_low_6_8: { mode: 'islands', note: 'S3 筑基冒险', goal: 15 },
  primary_high_9_12: { mode: 'islands', note: 'S4 进阶探险', goal: 25 },
  teen_12_15: { mode: 'islands', note: 'S5 少年拓展', goal: 30 },
};

export async function registerFamily(
  db: DbAdapter,
  payload: Record<string, unknown>,
  ip = '',
  userAgent = '',
): Promise<{ family: FamilyDto; token: string }> {
  const reg = await isRegistrationEnabled(db);
  if (!reg.enabled) {
    throw new ForbiddenError(reg.notice || '当前平台已暂停开放新家庭注册');
  }

  const { clean: name, norm: nameNorm } = validateFamilyName(payload.name);
  const email = validateEmail(payload.email);
  const pw = validatePassword(payload.password);
  const phone = validatePhone(payload.phone);
  const guardianName = String(payload.guardian_name || '爸爸妈妈').trim().slice(0, 40) || '爸爸妈妈';
  const starterChild = String(payload.child_name || '').trim().slice(0, 30);

  const rawAgeStage = String(payload.age_stage || '').trim();
  let ageStage = 'primary_low_6_8';
  if (rawAgeStage) {
    if (!(rawAgeStage in STAGE_META_MAP)) {
      throw new BadRequestError('不支持的孩子阶段，请从 S1–S4 中选择');
    }
    ageStage = rawAgeStage;
  }
  const stMeta = STAGE_META_MAP[ageStage];

  if (await db.first('SELECT 1 FROM families WHERE name_norm = ?', [nameNorm])) {
    throw new ConflictError('该家庭名称已被注册，请换一个');
  }
  if (await db.first('SELECT 1 FROM families WHERE email = ?', [email])) {
    throw new ConflictError('该邮箱已被注册，请直接登录');
  }

  let fid = `fam_${randomHex(4)}`;
  while (await db.first('SELECT 1 FROM families WHERE id = ?', [fid])) {
    fid = `fam_${randomHex(4)}`;
  }

  const stamp = nowIso();
  const pwHash = await hashPassword(pw);
  try {
    await db.run(
      `INSERT INTO families (
         id, name, name_norm, email, phone, password_hash, is_claimed, status,
         guardian_name, guardian_pin, initialized, notes, last_login_at, created_at, updated_at
       ) VALUES (?, ?, ?, ?, ?, ?, 1, 'active', ?, '', 1, '', ?, ?, ?)`,
      [fid, name, nameNorm, email, phone, pwHash, guardianName, stamp, stamp, stamp],
    );
  } catch (err) {
    const msg = String(err);
    if (msg.includes('UNIQUE') || msg.includes('constraint')) {
      throw new ConflictError('家庭名称或邮箱已存在');
    }
    throw err;
  }

  await db.run(
    `INSERT OR IGNORE INTO family_integrations (
       family_id, agent_enabled, agent_token_hash, agent_token_preview,
       llm_base_url, llm_api_key, llm_model, coaching_prompt, updated_at
     ) VALUES (?, 1, '', '', '', '', '', '', ?)`,
    [fid, stamp],
  );

  const childName = starterChild || '宝贝';
  const childId = `kid_${Date.now() % 1_000_000}_${randomHex(2)}`;
  await db.run(
    `INSERT INTO learners (
       id, family_id, name, is_primary, theme, stage_note, visual_style, companion,
       role, experience_mode, age_stage, birth_ym, grade, avatar_text, interests, focus_notes,
       daily_goal_min, sort_order, archived, created_at, updated_at
     ) VALUES (?, ?, ?, 1, 'dino', ?, 'storybook', 'truck',
               'child', ?, ?, '', '', ?, '', '', ?, 1, 0, ?, ?)`,
    [childId, fid, childName, stMeta.note, stMeta.mode, ageStage, childName.slice(0, 1), stMeta.goal, stamp, stamp],
  );

  const token = await issueSession(db, 'family', FAMILY_TTL_SEC, { familyId: fid, ip, userAgent });
  await logAuthOp(db, 'family', 'family.register', guardianName, 'family', fid, fid, ip, { name });
  const row = await db.first<Record<string, unknown>>('SELECT * FROM families WHERE id = ?', [fid]);
  if (!row) throw new Error('家庭创建失败');
  return { family: formatFamily(row), token };
}

export async function claimDefaultFamily(
  db: DbAdapter,
  payload: Record<string, unknown>,
  ip = '',
  userAgent = '',
): Promise<{ family: FamilyDto; token: string }> {
  const { clean: name, norm: nameNorm } = validateFamilyName(payload.name);
  const email = validateEmail(payload.email);
  const pw = validatePassword(payload.password);
  const phone = validatePhone(payload.phone);
  const guardianName = String(payload.guardian_name || '').trim().slice(0, 40);

  const row = await db.first<Record<string, unknown>>('SELECT * FROM families WHERE id = ?', [DEFAULT_FAMILY_ID]);
  if (!row) throw new BadRequestError('未找到存量默认家庭');
  if (
    Number(row.is_claimed || 0) !== 0 ||
    String(row.password_hash || '').trim() ||
    String(row.email || '').trim()
  ) {
    throw new ConflictError('默认家庭已被认领，请使用账号密码登录');
  }
  if (await db.first('SELECT 1 FROM families WHERE name_norm = ? AND id != ?', [nameNorm, DEFAULT_FAMILY_ID])) {
    throw new ConflictError('该家庭名称已被其他家庭使用');
  }
  if (await db.first('SELECT 1 FROM families WHERE email = ? AND id != ?', [email, DEFAULT_FAMILY_ID])) {
    throw new ConflictError('该邮箱已被其他家庭使用');
  }

  const stamp = nowIso();
  const gName = guardianName || String(row.guardian_name || '爸爸妈妈');
  const pwHash = await hashPassword(pw);
  const res = await db.run(
    `UPDATE families
     SET name=?, name_norm=?, email=?, phone=?, password_hash=?, is_claimed=1,
         guardian_name=?, initialized=1, last_login_at=?, updated_at=?
     WHERE id=? AND is_claimed=0`,
    [name, nameNorm, email, phone, pwHash, gName, stamp, stamp, DEFAULT_FAMILY_ID],
  );
  if (res.changes === 0) {
    throw new ConflictError('默认家庭已被认领，请使用账号密码登录');
  }
  const token = await issueSession(db, 'family', FAMILY_TTL_SEC, {
    familyId: DEFAULT_FAMILY_ID,
    ip,
    userAgent,
  });
  await logAuthOp(db, 'family', 'family.claim', gName, 'family', DEFAULT_FAMILY_ID, DEFAULT_FAMILY_ID, ip, { name });
  const updated = await db.first<Record<string, unknown>>('SELECT * FROM families WHERE id = ?', [DEFAULT_FAMILY_ID]);
  return { family: formatFamily(updated ?? row), token };
}

export async function loginFamily(
  db: DbAdapter,
  identifier: string,
  password: string,
  ip = '',
  userAgent = '',
): Promise<{ family: FamilyDto; token: string }> {
  const ident = String(identifier || '').trim();
  const pw = String(password || '');
  if (!ident || !pw) throw new AuthError('请输入邮箱（或家庭名称）和密码');

  const row = ident.includes('@')
    ? await db.first<Record<string, unknown>>('SELECT * FROM families WHERE email = ?', [normalizeEmail(ident)])
    : await db.first<Record<string, unknown>>('SELECT * FROM families WHERE name_norm = ?', [normalizeName(ident)]);

  if (!row || !String(row.password_hash || '').trim() || !(await verifyPassword(pw, String(row.password_hash)))) {
    throw new AuthError('账号或密码错误');
  }
  if (String(row.status || 'active') !== 'active') {
    throw new ForbiddenError('该家庭账号已被停用，请联系平台管理员');
  }
  const fid = String(row.id);
  const stamp = nowIso();
  await db.run('UPDATE families SET last_login_at = ?, updated_at = ? WHERE id = ?', [stamp, stamp, fid]);
  const token = await issueSession(db, 'family', FAMILY_TTL_SEC, { familyId: fid, ip, userAgent });
  await logAuthOp(db, 'family', 'family.auth.login', String(row.guardian_name || '家长'), 'family', fid, fid, ip);
  const updated = await db.first<Record<string, unknown>>('SELECT * FROM families WHERE id = ?', [fid]);
  return { family: formatFamily(updated ?? row), token };
}

export async function getFamilySession(db: DbAdapter, rawToken: string): Promise<FamilyDto | null> {
  if (!rawToken) return null;
  const tokHash = await hashToken(rawToken);
  const now = nowIso();
  const row = await db.first<Record<string, unknown>>(
    `SELECT f.* FROM auth_sessions s
     JOIN families f ON f.id = s.family_id
     WHERE s.token_hash = ? AND s.scope = 'family' AND s.expires_at > ? AND COALESCE(f.status, 'active') = 'active'`,
    [tokHash, now],
  );
  return row ? formatFamily(row) : null;
}

// ==================== Email Outbox (Worker-safe) ====================

export async function queueReplyEmail(
  db: DbAdapter,
  familyId: string,
  threadId: number,
  threadTitle: string,
  senderName: string,
  replyContent: string,
): Promise<number | null> {
  const fam = await db.first<{ name: string; email: string }>('SELECT name, email FROM families WHERE id = ?', [familyId]);
  const toEmail = String(fam?.email || '').trim();
  if (!toEmail) return null;

  const subject = `留言新回复：${threadTitle}`.slice(0, 160);
  const body =
    `您好，${fam?.name || '家长'}：\n\n` +
    `您在慢慢学院提交的留言「${threadTitle}」收到了来自「${senderName}」的新回复：\n\n` +
    `${replyContent}\n\n` +
    `您可以登录家庭管理后台 /family 查看完整对话。\n`;

  const errMsg = db.driver === 'd1' ? 'Cloudflare Workers 暂未接入 HTTP 邮件网关（已入队记录）' : 'SMTP 未启用（已入队记录）';
  const res = await db.run(
    `INSERT INTO email_outbox (family_id, thread_id, to_email, subject, body_text, status, error_message, created_at, sent_at)
     VALUES (?, ?, ?, ?, ?, 'skipped', ?, ?, '')`,
    [familyId, threadId, toEmail, subject, body, errMsg, nowIso()],
  );
  return res.lastRowId;
}

export async function listEmailOutbox(db: DbAdapter, limit = 100): Promise<Array<Record<string, unknown>>> {
  const lim = Math.max(1, Math.min(300, Math.floor(limit || 100)));
  const rows = await db.all<Record<string, unknown>>(
    'SELECT * FROM email_outbox ORDER BY id DESC LIMIT ?',
    [lim],
  );
  return rows.map((r) => ({ ...r, to_email: maskEmail(String(r.to_email || '')) }));
}

export { constantTimeEqualStr };
