import { Hono, type Context } from 'hono';
import audioManifestRaw from './data/audio-manifest.json';
import type { DbAdapter } from './db/types';
import {
  ALL_GAME_HANZI,
  ALL_HANZI_ITEMS,
  buildDailyQuest,
  buildWorldMap,
  curriculum,
  orderItemsAdaptive,
  recommendAgeStage,
} from './lib/content';
import { buildLearnerProgression } from './lib/progression';
import {
  AppError,
  AuthError,
  BadRequestError,
  ForbiddenError,
  PayloadTooLargeError,
} from './lib/errors';
import * as auth from './services/auth';
import * as familySvc from './services/family';
import * as learning from './services/learning';
import * as platform from './services/platform';

const audioManifest = audioManifestRaw as { engine?: string; files?: Record<string, string> };
const MAX_BODY_BYTES = 64_000;
const MAX_ADMIN_SETTINGS_BYTES = 520_000;

export interface StaticAssetFetcher {
  fetchAsset(mappedRelPath: string, request: Request): Promise<Response>;
}

export interface AppRuntime {
  runtimeName: 'cloudflare-workers' | 'node';
  allowUnclaimedDefault: boolean;
  db: DbAdapter;
  assets: StaticAssetFetcher;
  getLanUrls(baseUrl: string): learning.LanUrls;
  envAdminUser?: string;
  envAdminPass?: string;
}

const SINGLE_ASSET_MAP: Record<string, string> = {
  'app.css': 'play/app.css',
  'app.js': 'play/app.js',
  'manifest.json': 'play/manifest.json',
  'family.css': 'family/family.css',
  'family.js': 'family/family.js',
  'family.html': 'family/family.html',
  'platform.css': 'platform/platform.css',
  'platform.js': 'platform/platform.js',
  'platform.html': 'platform/platform.html',
  'admin.css': 'admin/admin.css',
  'admin.js': 'admin/admin.js',
  'admin.html': 'admin/admin.html',
};

export function mapPublicAssetPath(rawPath: string): string | null {
  let decoded = rawPath;
  try {
    decoded = decodeURIComponent(decodeURIComponent(rawPath));
  } catch {
    return null;
  }
  if (decoded.includes('\0') || decoded.includes('\\')) return null;
  const segments = decoded.split('/').filter(Boolean);
  if (segments.some((s) => s === '..' || s === '.')) return null;
  const rel = segments.join('/');
  if (!rel) return 'landing/index.html';
  if (rel in SINGLE_ASSET_MAP) return SINGLE_ASSET_MAP[rel];
  if (rel.startsWith('art/') || rel.startsWith('audio/') || rel.startsWith('vendor/')) {
    return `assets/${rel}`;
  }
  return rel;
}

function applySecurityHeaders(res: Response, cacheControl?: string): Response {
  const headers = new Headers(res.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'no-referrer');
  headers.set(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; " +
      "img-src 'self' data: blob:; media-src 'self' blob: data:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'",
  );
  if (cacheControl) headers.set('Cache-Control', cacheControl);
  return new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers,
  });
}

function jsonWithCookies(
  payload: unknown,
  status = 200,
  cookies: string[] = [],
): Response {
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  for (const ck of cookies) headers.append('Set-Cookie', ck);
  return applySecurityHeaders(new Response(JSON.stringify(payload), { status, headers }));
}

async function readJsonBody(c: Context, maxBytes = MAX_BODY_BYTES): Promise<Record<string, unknown>> {
  const lenHdr = c.req.header('content-length');
  if (lenHdr) {
    const n = Number(lenHdr);
    if (!Number.isFinite(n) || n < 0) throw new BadRequestError('Content-Length 无效');
    if (n > maxBytes) throw new PayloadTooLargeError('请求体过大');
  }
  const text = await c.req.text();
  if (!text) return {};
  if (new TextEncoder().encode(text).byteLength > maxBytes) {
    throw new PayloadTooLargeError('请求体过大');
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new BadRequestError('JSON 格式无效');
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new BadRequestError('请求体必须是 JSON 对象');
  }
  return parsed as Record<string, unknown>;
}

function getBaseUrl(c: Context): string {
  const u = new URL(c.req.url);
  const proto = (c.req.header('x-forwarded-proto') || '').split(',')[0].trim() || u.protocol.replace(':', '');
  const host = c.req.header('host') || u.host;
  return `${proto}://${host}`;
}

export function createApp(rt: AppRuntime) {
  const app = new Hono();

  // Global error handler
  app.onError((err, c) => {
    if (err instanceof AppError) {
      return jsonWithCookies(
        err.code ? { error: err.message, code: err.code } : { error: err.message },
        err.status,
      );
    }
    console.error('[manman_academy] unhandled error:', err);
    return jsonWithCookies({ error: `服务异常：${err instanceof Error ? err.message : String(err)}` }, 500);
  });

  // Helper: auth resolvers
  const requirePlatform = async (c: Context) => {
    const cookies = auth.parseCookies(c.req.raw.headers);
    const admin = await auth.getAdminSession(rt.db, cookies[auth.PLATFORM_COOKIE] || '');
    if (!admin) throw new AuthError('请先登录平台管理员账号');
    return admin;
  };

  const requireFamily = async (c: Context) => {
    const cookies = auth.parseCookies(c.req.raw.headers);
    const fam = await auth.getFamilySession(rt.db, cookies[auth.FAMILY_COOKIE] || '');
    if (!fam) throw new AuthError('请先登录家庭账号');
    return fam;
  };

  const resolveEduFamily = async (c: Context): Promise<{ familyId: string; isAuthed: boolean }> => {
    const cookies = auth.parseCookies(c.req.raw.headers);
    const fam = await auth.getFamilySession(rt.db, cookies[auth.FAMILY_COOKIE] || '');
    if (fam) return { familyId: fam.id, isAuthed: true };
    if (rt.allowUnclaimedDefault && (await auth.isDefaultFamilyUnclaimed(rt.db))) {
      return { familyId: auth.DEFAULT_FAMILY_ID, isAuthed: false };
    }
    throw new AuthError('请爸爸妈妈先登录慢慢学院家庭账号');
  };

  const hasEduAccess = async (c: Context): Promise<boolean> => {
    const cookies = auth.parseCookies(c.req.raw.headers);
    if (await auth.getFamilySession(rt.db, cookies[auth.FAMILY_COOKIE] || '')) return true;
    if (rt.allowUnclaimedDefault && (await auth.isDefaultFamilyUnclaimed(rt.db))) return true;
    return false;
  };

  const serveMappedAsset = async (c: Context, rawPath: string): Promise<Response> => {
    const mapped = mapPublicAssetPath(rawPath);
    if (!mapped) {
      return jsonWithCookies({ error: '禁止访问' }, 403);
    }
    const res = await rt.assets.fetchAsset(mapped, c.req.raw);
    if (res.status === 404) {
      return jsonWithCookies({ error: '资源不存在' }, 404);
    }
    const isLongCache = mapped.startsWith('assets/audio/') || mapped.startsWith('assets/vendor/hanzi-data/');
    return applySecurityHeaders(res, isLongCache ? 'public, max-age=604800' : 'no-cache');
  };

  // Optional CSRF check for all state-changing API calls
  app.use('/api/*', async (c, next) => {
    if (c.req.method === 'POST' || c.req.method === 'PUT' || c.req.method === 'DELETE' || c.req.method === 'PATCH') {
      auth.checkOriginCsrf(c.req.raw.headers, c.req.url);
    }
    await next();
  });

  // ==================== Page Routes ====================
  const handleHome = async (c: Context) => {
    const target = (await hasEduAccess(c)) ? 'play/index.html' : 'landing/index.html';
    return serveMappedAsset(c, target);
  };
  app.get('/', handleHome);
  app.get('/index.html', handleHome);

  for (const p of ['/home', '/home/', '/about', '/about/', '/intro', '/intro/']) {
    app.get(p, (c) => serveMappedAsset(c, 'landing/index.html'));
  }
  for (const p of ['/play', '/play/']) {
    app.get(p, (c) => serveMappedAsset(c, 'play/index.html'));
  }
  for (const p of ['/family', '/family/']) {
    app.get(p, (c) => serveMappedAsset(c, 'family/family.html'));
  }
  for (const p of ['/platform', '/platform/']) {
    app.get(p, (c) => serveMappedAsset(c, 'platform/platform.html'));
  }
  for (const p of ['/admin', '/admin/']) {
    app.get(p, (c) => serveMappedAsset(c, 'admin/admin.html'));
  }

  // ==================== Public / Edu GET APIs ====================
  app.get('/api/edu/health', async (c) => {
    return jsonWithCookies({
      ok: true,
      service: 'manman_academy',
      version: '6.0',
      runtime: rt.runtimeName,
      db_exists: true,
      audio_engine: audioManifest.engine || 'missing',
      audio_count: Object.keys(audioManifest.files || {}).length,
      allow_unclaimed_default: rt.allowUnclaimedDefault,
      lan_urls: rt.getLanUrls(getBaseUrl(c)),
    });
  });

  app.get('/api/edu/settings/public', async () => {
    return jsonWithCookies({ settings: await platform.getPublicSiteSettings(rt.db) });
  });

  app.get('/api/edu/bootstrap', async (c) => {
    const { familyId, isAuthed } = await resolveEduFamily(c);
    const reqLearner = (c.req.query('learner') || '').trim();
    const learners = await learning.listLearners(rt.db, { includeArchived: false, familyId });
    const defaultLearner = learners.find((l) => l.role !== 'guardian') ?? learners[0] ?? null;

    let learner: Record<string, unknown> | null = null;
    if (reqLearner) {
      learner = learners.find((l) => l.id === reqLearner) ?? null;
      if (!learner) {
        try {
          const cand = await learning.getLearner(rt.db, reqLearner, familyId);
          if (!cand.archived) learner = cand;
        } catch {
          learner = null;
        }
      }
    } else {
      // A tab can outlive a login, an archive or a role change. Only resume active children.
      const resumeChild = (c.req.query('resume_child') || '').trim();
      if (resumeChild) {
        learner = learners.find((l) => l.id === resumeChild && l.role !== 'guardian' && l.id !== 'guardian') ?? null;
      }
    }
    if (!learner) learner = defaultLearner;
    if (!learner) {
      throw new BadRequestError('当前家庭没有可用角色，请在 /family 添加至少一个孩子档案');
    }

    const learnerId = String(learner.id);
    const reqSim = (c.req.query('simulate') || '').trim();
    let simTarget: Record<string, unknown> | null = null;
    if (reqSim && (learner.role === 'guardian' || learnerId === 'guardian')) {
      simTarget = learners.find((l) => l.id === reqSim && l.role !== 'guardian' && l.id !== 'guardian') ?? null;
    }

    const viewLearnerId = simTarget ? String(simTarget.id) : learnerId;
    const effectiveLearner = simTarget ?? learner;
    const activeStageId = String(effectiveLearner.age_stage || '').trim() ||
      recommendAgeStage(String(effectiveLearner.birth_ym || ''), String(effectiveLearner.experience_mode || 'islands'), String(effectiveLearner.grade || ''));

    const stageMeta = await platform.getCmsStage(rt.db, activeStageId);
    const liveStages = await platform.listCmsStages(rt.db, false);
    const customWork = Number(effectiveLearner.eye_rest_work_min || 0);
    const workMin = customWork >= 5 && customWork <= 60 ? customWork : Number(stageMeta.default_work_min ?? 15);
    const breakMin = Number(stageMeta.default_break_min ?? 5);

    const lanUrls = rt.getLanUrls(getBaseUrl(c));
    const summary = await learning.getSummary(rt.db, { days: 7, familyId, lanUrls });
    const hanziAttempts = await learning.getRecentAttempts(rt.db, viewLearnerId, { module: 'hanzi', days: 30 });
    const pinyinAttempts = await learning.getRecentAttempts(rt.db, viewLearnerId, { module: 'pinyin', days: 30 });
    const mathAttempts = await learning.getRecentAttempts(rt.db, viewLearnerId, { module: 'math', days: 30 });
    const break10Attempts = await learning.getRecentAttempts(rt.db, viewLearnerId, { module: 'break10', days: 30 });
    const enAttempts = await learning.getRecentAttempts(rt.db, viewLearnerId, { module: 'english', days: 30 });
    const todayByModule = await learning.getTodayCountsByModule(rt.db, viewLearnerId);
    const learnerToday = await learning.getLearnerToday(rt.db, viewLearnerId);
    const allAttempts = await learning.getAllAttemptsSummary(rt.db, viewLearnerId);
    const gameHanziStats: Record<string, { attempts: number; ok: number; ind_ok: number; mistakes: number }> = {};
    const learnedHanziSet = new Set<string>();
    for (const a of allAttempts) {
      if (a.module === 'hanzi' && Boolean(a.is_correct)) {
        const ch = String(a.item_key || '');
        if (ch.length === 1) learnedHanziSet.add(ch);
      }
      if (a.module === 'game' && String(a.item_key || '').startsWith('gm_n4:')) {
        const ch = String(a.item_key).slice('gm_n4:'.length);
        if (!ch) continue;
        const st = gameHanziStats[ch] ?? { attempts: 0, ok: 0, ind_ok: 0, mistakes: 0 };
        st.attempts += 1;
        if (Boolean(a.is_correct)) {
          st.ok += 1;
          if (a.independence === 'independent') st.ind_ok += 1;
        }
        st.mistakes += Number(a.mistakes_count ?? 0) || 0;
        gameHanziStats[ch] = st;
      }
    }
    const learnedHanziChars = [...learnedHanziSet];
    const stageIslands = await familySvc.getEffectiveThemesForLearner(rt.db, familyId, viewLearnerId, activeStageId);
    const allCmsIslands = await platform.getCmsIslands(rt.db, true);
    const progression = buildLearnerProgression(allAttempts, allCmsIslands, liveStages, activeStageId);

    const customItems = await platform.listCmsItems(rt.db, { module: 'custom', includeDisabled: false });
    const aiItems = await platform.listCmsItems(rt.db, { module: 'ai', includeDisabled: false });
    const dbDirItems = await platform.listCmsItems(rt.db, { module: 'direction', includeDisabled: false });

    const dirMap = new Map<string, Record<string, unknown>>();
    for (const d of curriculum.DIRECTION_ITEMS) dirMap.set(d.key, { ...d });
    for (const row of dbDirItems) {
      const k = String(row.item_key || row.key || '');
      if (!k) continue;
      const pl = row.payload && typeof row.payload === 'object' ? (row.payload as Record<string, unknown>) : {};
      dirMap.set(k, { ...(dirMap.get(k) ?? {}), ...pl, key: k, title: String(row.title || dirMap.get(k)?.title || k) });
    }

    const family = await familySvc.getFamily(rt.db, familyId);
    const pubSettings = await platform.getPublicSiteSettings(rt.db);
    const learnerCounts = await learning.getLearnerCounts(rt.db, familyId);

    return jsonWithCookies({
      auth_mode: isAuthed ? 'session' : 'unclaimed_default',
      family: {
        id: family.id,
        name: family.name,
        guardian_name: family.guardian_name,
        has_pin: family.has_pin,
        is_claimed: family.is_claimed,
      },
      learner,
      simulating: simTarget,
      learners,
      age_stages: liveStages,
      active_stage: stageMeta,
      eye_rest: {
        work_min: workMin,
        break_min: breakMin,
        work_sec: workMin * 60,
        break_sec: breakMin * 60,
      },
      infant_offline_guide: curriculum.OFFLINE_INFANT_GUIDE,
      site_settings: pubSettings,
      themes: curriculum.THEMES,
      visual_styles: curriculum.VISUAL_STYLES,
      companions: curriculum.COMPANIONS,
      daily_quest: buildDailyQuest(todayByModule),
      world_map: buildWorldMap(allAttempts, stageIslands),
      today: learnerToday,
      progression,
      stats_for_parent: {
        days: summary.days,
        total_attempts: summary.total_attempts,
        estimated_minutes: summary.estimated_minutes,
        independence_rate: summary.independence_rate,
        independence_counts: summary.independence_counts,
        challenge_count: summary.challenge_count,
        modules: summary.modules,
        weak_items: summary.weak_items,
        recent_notes: summary.recent_notes,
        learner_counts: learnerCounts,
      },
      modules: {
        hanzi: orderItemsAdaptive(ALL_HANZI_ITEMS as Array<Record<string, unknown>>, hanziAttempts, 'key'),
        game_hanzi: ALL_GAME_HANZI,
        pinyin: orderItemsAdaptive(curriculum.PINYIN_PAIRS, pinyinAttempts, 'id'),
        math: orderItemsAdaptive(curriculum.MATH_ITEMS, mathAttempts, 'key', curriculum.MATH_CHALLENGES, 5),
        break10: orderItemsAdaptive(curriculum.BREAK10_ITEMS, break10Attempts, 'key'),
        english: orderItemsAdaptive(curriculum.ENGLISH_ITEMS, enAttempts, 'key'),
        rongbao: curriculum.RONGBAO_CARDS,
        direction: [...dirMap.values()],
        custom: customItems,
        ai: aiItems,
      },
      learned_hanzi_chars: learnedHanziChars,
      game_hanzi_stats: gameHanziStats,
      direction_scenes: curriculum.DIRECTION_SCENES,
      parent_cheatsheet: curriculum.PARENT_CHEATSHEET,
      audio: audioManifest.files || {},
      audio_engine: audioManifest.engine || 'missing',
    });
  });

  app.get('/api/edu/summary', async (c) => {
    const { familyId } = await resolveEduFamily(c);
    const days = Number(c.req.query('days') || '7') || 7;
    const summary = await learning.getSummary(rt.db, { days, familyId, lanUrls: rt.getLanUrls(getBaseUrl(c)) });
    return jsonWithCookies({ ...summary, learner_counts: await learning.getLearnerCounts(rt.db, familyId) });
  });

  app.get('/api/edu/feedback', async (c) => {
    const { familyId } = await resolveEduFamily(c);
    const status = (c.req.query('status') || '').trim();
    return jsonWithCookies({ threads: await familySvc.listFeedbackThreads(rt.db, { status, familyId }) });
  });

  app.get('/api/edu/print-sheet', async (c) => {
    const { familyId } = await resolveEduFamily(c);
    let reqLearner = (c.req.query('learner') || '').trim();
    if (!reqLearner) {
      const ls = await learning.listLearners(rt.db, { includeArchived: false, familyId });
      reqLearner = ls[0] ? String(ls[0].id) : '';
    }
    const htmlDoc = await learning.renderPrintSheetHtml(rt.db, reqLearner, c.req.query('chars') || '', familyId);
    return applySecurityHeaders(
      new Response(htmlDoc, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      }),
    );
  });

  // ==================== Edu Learning POST APIs ====================
  app.post('/api/edu/attempt', async (c) => {
    const { familyId } = await resolveEduFamily(c);
    const payload = await readJsonBody(c);
    const result = await learning.recordAttempt(rt.db, payload, familyId);
    const lid = result.learner_id;
    const lrObj = await learning.getLearner(rt.db, lid, familyId);
    const lrStage = String(lrObj.age_stage || '').trim() ||
      recommendAgeStage(String(lrObj.birth_ym || ''), String(lrObj.experience_mode || 'islands'), String(lrObj.grade || ''));
    const todayByModule = await learning.getTodayCountsByModule(rt.db, lid);
    const learnerToday = await learning.getLearnerToday(rt.db, lid);
    const allAttempts = await learning.getAllAttemptsSummary(rt.db, lid);
    const stageIslands = await familySvc.getEffectiveThemesForLearner(rt.db, familyId, lid, lrStage);
    const allCmsIslands = await platform.getCmsIslands(rt.db, true);
    const liveStages = await platform.listCmsStages(rt.db, false);
    const progression = buildLearnerProgression(allAttempts, allCmsIslands, liveStages, lrStage);
    return jsonWithCookies(
      {
        ok: true,
        attempt: result,
        daily_quest: buildDailyQuest(todayByModule),
        world_map: buildWorldMap(allAttempts, stageIslands),
        today: learnerToday,
        progression,
      },
      201,
    );
  });

  app.post('/api/edu/event', async (c) => {
    const { familyId } = await resolveEduFamily(c);
    const payload = await readJsonBody(c);
    return jsonWithCookies({ ok: true, event: await familySvc.recordActivityEvent(rt.db, payload, familyId) }, 201);
  });

  app.post('/api/edu/feedback', async (c) => {
    const { familyId } = await resolveEduFamily(c);
    const payload = await readJsonBody(c);
    const ip = auth.getClientIp(c.req.raw.headers);
    return jsonWithCookies({ ok: true, thread: await familySvc.createFeedbackThread(rt.db, payload, { familyId, ip }) }, 201);
  });

  app.post('/api/edu/feedback/reply', async (c) => {
    const { familyId } = await resolveEduFamily(c);
    const payload = await readJsonBody(c);
    const ip = auth.getClientIp(c.req.raw.headers);
    const thread = await familySvc.replyFeedbackThread(
      rt.db,
      Number(payload.thread_id || 0),
      String(payload.content || ''),
      { senderRole: 'parent', senderName: String(payload.sender_name || '家长'), familyId, ip },
    );
    return jsonWithCookies({ ok: true, thread }, 201);
  });

  app.post('/api/edu/interest', async (c) => {
    const { familyId } = await resolveEduFamily(c);
    const payload = await readJsonBody(c);
    const event = await learning.recordInterest(
      rt.db,
      String(payload.learner_id || '').trim(),
      String(payload.theme || '').trim(),
      String(payload.source || 'click').trim(),
      familyId,
    );
    return jsonWithCookies({ ok: true, event }, 201);
  });

  app.post('/api/edu/learner/theme', async (c) => {
    const { familyId } = await resolveEduFamily(c);
    const payload = await readJsonBody(c);
    const learner = await learning.updateLearnerPrefs(
      rt.db,
      String(payload.learner_id || '').trim(),
      { theme: String(payload.theme || '').trim() },
      familyId,
    );
    return jsonWithCookies({ ok: true, learner });
  });

  app.post('/api/edu/learner/prefs', async (c) => {
    const { familyId } = await resolveEduFamily(c);
    const payload = await readJsonBody(c);
    const visualStyle = payload.visual_style !== undefined && payload.visual_style !== null ? String(payload.visual_style).trim() : null;
    const companion = payload.companion !== undefined && payload.companion !== null ? String(payload.companion).trim() : null;
    const theme = payload.theme !== undefined && payload.theme !== null ? String(payload.theme).trim() : null;
    if (visualStyle === null && companion === null && theme === null) {
      throw new BadRequestError('至少提供一个偏好字段');
    }
    const learner = await learning.updateLearnerPrefs(
      rt.db,
      String(payload.learner_id || '').trim(),
      { visual_style: visualStyle, companion, theme },
      familyId,
    );
    return jsonWithCookies({ ok: true, learner });
  });

  app.post('/api/edu/learner/reset', async (c) => {
    const { familyId } = await resolveEduFamily(c);
    const payload = await readJsonBody(c);
    const lid = String(payload.learner_id || '').trim();
    if (!lid) throw new BadRequestError('必须指定要重置的角色 learner_id');
    const resetInfo = await learning.resetLearnerProgress(rt.db, lid, Boolean(payload.include_notes), familyId);
    const lrObj = await learning.getLearner(rt.db, lid, familyId);
    const lrStage = String(lrObj.age_stage || '').trim() ||
      recommendAgeStage(String(lrObj.birth_ym || ''), String(lrObj.experience_mode || 'islands'), String(lrObj.grade || ''));
    const todayByModule = await learning.getTodayCountsByModule(rt.db, lid);
    const learnerToday = await learning.getLearnerToday(rt.db, lid);
    const allAttempts = await learning.getAllAttemptsSummary(rt.db, lid);
    const stageIslands = await familySvc.getEffectiveThemesForLearner(rt.db, familyId, lid, lrStage);
    const allCmsIslands = await platform.getCmsIslands(rt.db, true);
    const liveStages = await platform.listCmsStages(rt.db, false);
    const progression = buildLearnerProgression(allAttempts, allCmsIslands, liveStages, lrStage);
    return jsonWithCookies({
      ok: true,
      ...resetInfo,
      learner_counts: await learning.getLearnerCounts(rt.db, familyId),
      today: learnerToday,
      daily_quest: buildDailyQuest(todayByModule),
      world_map: buildWorldMap(allAttempts, stageIslands),
      progression,
    });
  });

  app.post('/api/edu/note', async (c) => {
    const { familyId } = await resolveEduFamily(c);
    const payload = await readJsonBody(c);
    const note = await learning.recordNote(
      rt.db,
      String(payload.learner_id || '').trim(),
      String(payload.note || ''),
      String(payload.module || '').trim(),
      familyId,
    );
    return jsonWithCookies({ ok: true, note }, 201);
  });

  app.post('/api/edu/pin/verify', async (c) => {
    const { familyId } = await resolveEduFamily(c);
    const payload = await readJsonBody(c);
    const ok = await familySvc.verifyGuardianPin(rt.db, String(payload.pin || ''), familyId);
    return jsonWithCookies({ ok });
  });

  // ==================== Family Auth & Protected APIs ====================
  app.get('/api/family/auth/me', async (c) => {
    const cookies = auth.parseCookies(c.req.raw.headers);
    const fam = await auth.getFamilySession(rt.db, cookies[auth.FAMILY_COOKIE] || '');
    const reg = await auth.isRegistrationEnabled(rt.db);
    return jsonWithCookies({
      authenticated: Boolean(fam),
      family: fam,
      can_claim_default: rt.allowUnclaimedDefault && (await auth.isDefaultFamilyUnclaimed(rt.db)),
      registration_enabled: reg.enabled,
      registration_notice: reg.notice,
    });
  });

  app.get('/api/family/auth/check-name', async (c) => {
    return jsonWithCookies(await auth.checkFamilyNameAvailable(rt.db, c.req.query('name') || ''));
  });

  app.post('/api/family/auth/register', async (c) => {
    const payload = await readJsonBody(c);
    const ip = auth.getClientIp(c.req.raw.headers);
    const ua = c.req.header('user-agent') || '';
    const { family, token } = await auth.registerFamily(rt.db, payload, ip, ua);
    const ck = auth.buildCookieHeader(auth.FAMILY_COOKIE, token, auth.FAMILY_TTL_SEC, c.req.raw.headers, c.req.url);
    return jsonWithCookies({ ok: true, family }, 201, [ck]);
  });

  app.post('/api/family/auth/claim', async (c) => {
    const payload = await readJsonBody(c);
    const ip = auth.getClientIp(c.req.raw.headers);
    const ua = c.req.header('user-agent') || '';
    const { family, token } = await auth.claimDefaultFamily(rt.db, payload, ip, ua);
    const ck = auth.buildCookieHeader(auth.FAMILY_COOKIE, token, auth.FAMILY_TTL_SEC, c.req.raw.headers, c.req.url);
    return jsonWithCookies({ ok: true, family }, 200, [ck]);
  });

  app.post('/api/family/auth/login', async (c) => {
    const payload = await readJsonBody(c);
    const ip = auth.getClientIp(c.req.raw.headers);
    const ua = c.req.header('user-agent') || '';
    const ident = String(payload.identifier || payload.email || payload.name || '');
    const { family, token } = await auth.loginFamily(rt.db, ident, String(payload.password || ''), ip, ua);
    const ck = auth.buildCookieHeader(auth.FAMILY_COOKIE, token, auth.FAMILY_TTL_SEC, c.req.raw.headers, c.req.url);
    return jsonWithCookies({ ok: true, family }, 200, [ck]);
  });

  app.post('/api/family/auth/logout', async (c) => {
    const cookies = auth.parseCookies(c.req.raw.headers);
    await auth.logoutSession(rt.db, cookies[auth.FAMILY_COOKIE] || '', 'family');
    const ck = auth.clearCookieHeader(auth.FAMILY_COOKIE, c.req.raw.headers, c.req.url);
    return jsonWithCookies({ ok: true }, 200, [ck]);
  });

  app.get('/api/family/overview', async (c) => {
    const fam = await requireFamily(c);
    const ov = await familySvc.getFamilyOverview(rt.db, fam.id, rt.getLanUrls(getBaseUrl(c)));
    return jsonWithCookies({
      ...ov,
      age_stages: await platform.listCmsStages(rt.db, false),
      visual_styles: curriculum.VISUAL_STYLES,
      companions: curriculum.COMPANIONS,
    });
  });

  app.get('/api/family/learner-themes', async (c) => {
    const fam = await requireFamily(c);
    const lid = (c.req.query('learner') || '').trim();
    if (!lid) throw new BadRequestError('必须指定 learner 参数');
    return jsonWithCookies(await familySvc.getLearnerThemePrefs(rt.db, fam.id, lid));
  });

  app.get('/api/family/profile', async (c) => {
    const fam = await requireFamily(c);
    return jsonWithCookies({ family: await familySvc.getFamily(rt.db, fam.id) });
  });

  app.post('/api/family/profile', async (c) => {
    const fam = await requireFamily(c);
    const payload = await readJsonBody(c);
    const updated = await familySvc.updateFamily(rt.db, payload, {
      familyId: fam.id,
      actor: fam.guardian_name,
      ip: auth.getClientIp(c.req.raw.headers),
    });
    return jsonWithCookies({ ok: true, family: updated });
  });

  app.get('/api/family/learners', async (c) => {
    const fam = await requireFamily(c);
    return jsonWithCookies({ learners: await familySvc.listLearnersFull(rt.db, { includeArchived: true, familyId: fam.id }) });
  });

  app.post('/api/family/learners', async (c) => {
    const fam = await requireFamily(c);
    const payload = await readJsonBody(c);
    const learner = await familySvc.upsertLearner(rt.db, payload, {
      familyId: fam.id,
      actor: fam.guardian_name,
      ip: auth.getClientIp(c.req.raw.headers),
    });
    return jsonWithCookies({
      ok: true,
      learner,
      learners: await familySvc.listLearnersFull(rt.db, { includeArchived: true, familyId: fam.id }),
    });
  });

  app.post('/api/family/learners/delete', async (c) => {
    const fam = await requireFamily(c);
    const payload = await readJsonBody(c);
    const res = await familySvc.deleteLearner(rt.db, String(payload.id || payload.learner_id || ''), {
      familyId: fam.id,
      actor: fam.guardian_name,
      ip: auth.getClientIp(c.req.raw.headers),
    });
    return jsonWithCookies({
      ok: true,
      ...res,
      learners: await familySvc.listLearnersFull(rt.db, { includeArchived: true, familyId: fam.id }),
    });
  });

  app.post('/api/family/guardian-mode', async (c) => {
    const fam = await requireFamily(c);
    const payload = await readJsonBody(c);
    const enabled = Boolean(payload.enabled);
    const res = await familySvc.setGuardianMode(rt.db, fam.id, enabled, {
      actor: fam.guardian_name,
      ip: auth.getClientIp(c.req.raw.headers),
    });
    return jsonWithCookies({
      ok: true,
      ...res,
      learners: await familySvc.listLearnersFull(rt.db, { includeArchived: true, familyId: fam.id }),
    });
  });

  app.get('/api/family/islands', async (c) => {
    const fam = await requireFamily(c);
    return jsonWithCookies({ islands: await familySvc.getFamilyIslandPrefs(rt.db, fam.id) });
  });

  app.post('/api/family/islands', async (c) => {
    const fam = await requireFamily(c);
    const payload = await readJsonBody(c);
    const prefs = payload.prefs && typeof payload.prefs === 'object' ? (payload.prefs as Record<string, unknown>) : payload;
    return jsonWithCookies({
      ok: true,
      islands: await familySvc.setFamilyIslandPrefs(rt.db, fam.id, prefs, {
        actor: fam.guardian_name,
        ip: auth.getClientIp(c.req.raw.headers),
      }),
    });
  });

  app.post('/api/family/learner-themes', async (c) => {
    const fam = await requireFamily(c);
    const payload = await readJsonBody(c);
    const lid = String(payload.learner_id || '').trim();
    if (!lid) throw new BadRequestError('必须指定 learner_id');
    const prefs = payload.prefs && typeof payload.prefs === 'object' ? (payload.prefs as Record<string, unknown>) : {};
    const res = await familySvc.setLearnerThemePrefs(rt.db, fam.id, lid, prefs, {
      actor: fam.guardian_name,
      ip: auth.getClientIp(c.req.raw.headers),
    });
    return jsonWithCookies({ ok: true, ...res });
  });

  app.post('/api/family/learner-appearance', async (c) => {
    const fam = await requireFamily(c);
    const payload = await readJsonBody(c);
    const lid = String(payload.learner_id || '').trim();
    if (!lid) throw new BadRequestError('必须指定 learner_id');
    const visualStyle = payload.visual_style !== undefined && payload.visual_style !== null && String(payload.visual_style).trim()
      ? String(payload.visual_style).trim()
      : null;
    const companion = payload.companion !== undefined && payload.companion !== null && String(payload.companion).trim()
      ? String(payload.companion).trim()
      : null;
    if (visualStyle === null && companion === null) {
      throw new BadRequestError('请提供要切换的画风或陪伴伙伴');
    }
    const updated = await learning.updateLearnerPrefs(
      rt.db,
      lid,
      { visual_style: visualStyle, companion },
      fam.id,
    );
    await platform.logOp(
      rt.db,
      'learner.appearance.update',
      'learner',
      lid,
      { visual_style: visualStyle, companion },
      fam.guardian_name,
      'family',
      fam.id,
      auth.getClientIp(c.req.raw.headers),
    );
    return jsonWithCookies({
      ok: true,
      learner: updated,
      learners: await familySvc.listLearnersFull(rt.db, { includeArchived: true, familyId: fam.id }),
    });
  });

  app.get('/api/family/events', async (c) => {
    const fam = await requireFamily(c);
    return jsonWithCookies({
      events: await familySvc.listActivityEvents(rt.db, {
        familyId: fam.id,
        learnerId: (c.req.query('learner') || '').trim(),
        days: Number(c.req.query('days') || '7') || 7,
        eventType: (c.req.query('event_type') || '').trim(),
        limit: Number(c.req.query('limit') || '120') || 120,
      }),
    });
  });

  app.get('/api/family/learner-analytics', async (c) => {
    const fam = await requireFamily(c);
    let lid = (c.req.query('learner') || '').trim();
    if (!lid) {
      const ls = await learning.listLearners(rt.db, { includeArchived: false, familyId: fam.id });
      const firstChild = ls.find((l) => String(l.role || 'child') !== 'guardian') ?? ls[0];
      lid = firstChild ? String(firstChild.id) : '';
    }
    if (!lid) throw new BadRequestError('当前家庭暂无可用角色');
    const days = Number(c.req.query('days') || '14') || 14;
    return jsonWithCookies(await familySvc.getLearnerAnalytics(rt.db, {
      familyId: fam.id,
      learnerId: lid,
      days,
    }));
  });

  app.post('/api/family/notes', async (c) => {
    const fam = await requireFamily(c);
    const payload = await readJsonBody(c);
    const note = await learning.recordNote(
      rt.db,
      String(payload.learner_id || '').trim(),
      String(payload.note || ''),
      String(payload.module || '').trim(),
      fam.id,
    );
    return jsonWithCookies({ ok: true, note }, 201);
  });

  app.get('/api/family/ai-export', async (c) => {
    const fam = await requireFamily(c);
    let lid = (c.req.query('learner') || '').trim();
    if (!lid) {
      const ls = await learning.listLearners(rt.db, { includeArchived: false, familyId: fam.id });
      lid = ls[0] ? String(ls[0].id) : '';
    }
    return jsonWithCookies(await familySvc.buildAiAnalysisPacket(rt.db, lid, Number(c.req.query('days') || '7') || 7, fam.id));
  });

  app.get('/api/family/coaching-reports', async (c) => {
    const fam = await requireFamily(c);
    return jsonWithCookies({
      reports: await familySvc.listAiCoachingReports(rt.db, {
        familyId: fam.id,
        learnerId: (c.req.query('learner') || '').trim(),
      }),
    });
  });

  app.post('/api/family/coaching-reports', async (c) => {
    const fam = await requireFamily(c);
    const payload = await readJsonBody(c);
    const report = await familySvc.createAiCoachingReport(rt.db, payload, {
      familyId: fam.id,
      actor: fam.guardian_name,
      ip: auth.getClientIp(c.req.raw.headers),
    });
    return jsonWithCookies({ ok: true, report }, 201);
  });

  app.post('/api/family/coaching-reports/generate', async (c) => {
    const fam = await requireFamily(c);
    const payload = await readJsonBody(c);
    const report = await familySvc.generateCoachingReportViaLlm(
      rt.db,
      String(payload.learner_id || '').trim(),
      Number(payload.days || 7) || 7,
      fam.id,
    );
    return jsonWithCookies({ ok: true, report }, 201);
  });

  app.get('/api/family/integrations', async (c) => {
    const fam = await requireFamily(c);
    const cfg = await familySvc.getFamilyIntegrations(rt.db, fam.id, true);
    const guide = platform.buildAgentGuide(getBaseUrl(c), Boolean(cfg.has_token), 'family');
    return jsonWithCookies({ config: cfg, guide });
  });

  app.post('/api/family/integrations', async (c) => {
    const fam = await requireFamily(c);
    const payload = await readJsonBody(c);
    const cfg = await familySvc.updateFamilyIntegrations(rt.db, fam.id, payload, {
      actor: fam.guardian_name,
      ip: auth.getClientIp(c.req.raw.headers),
    });
    const guide = platform.buildAgentGuide(getBaseUrl(c), Boolean(cfg.has_token), 'family');
    return jsonWithCookies({ ok: true, config: cfg, guide });
  });

  app.get('/api/family/feedback', async (c) => {
    const fam = await requireFamily(c);
    return jsonWithCookies({
      threads: await familySvc.listFeedbackThreads(rt.db, {
        status: (c.req.query('status') || '').trim(),
        familyId: fam.id,
      }),
    });
  });

  app.post('/api/family/feedback', async (c) => {
    const fam = await requireFamily(c);
    const payload = await readJsonBody(c);
    const thread = await familySvc.createFeedbackThread(rt.db, payload, {
      familyId: fam.id,
      ip: auth.getClientIp(c.req.raw.headers),
    });
    return jsonWithCookies({ ok: true, thread }, 201);
  });

  app.post('/api/family/feedback/reply', async (c) => {
    const fam = await requireFamily(c);
    const payload = await readJsonBody(c);
    const thread = await familySvc.replyFeedbackThread(
      rt.db,
      Number(payload.thread_id || 0),
      String(payload.content || ''),
      {
        senderRole: 'parent',
        senderName: String(payload.sender_name || fam.guardian_name),
        familyId: fam.id,
        ip: auth.getClientIp(c.req.raw.headers),
      },
    );
    return jsonWithCookies({ ok: true, thread }, 201);
  });

  // ==================== Platform Auth & Protected APIs ====================
  app.get('/api/platform/auth/me', async (c) => {
    if (rt.envAdminUser && rt.envAdminPass) {
      await auth.ensureEnvAdmin(rt.db, rt.envAdminUser, rt.envAdminPass);
    }
    const cookies = auth.parseCookies(c.req.raw.headers);
    const admin = await auth.getAdminSession(rt.db, cookies[auth.PLATFORM_COOKIE] || '');
    return jsonWithCookies({
      authenticated: Boolean(admin),
      admin,
      needs_setup: (await auth.adminCount(rt.db)) === 0,
    });
  });

  app.post('/api/platform/auth/setup', async (c) => {
    const payload = await readJsonBody(c);
    const { admin, token } = await auth.setupFirstAdmin(
      rt.db,
      String(payload.username || ''),
      String(payload.password || ''),
      String(payload.display_name || ''),
      auth.getClientIp(c.req.raw.headers),
      c.req.header('user-agent') || '',
    );
    const ck = auth.buildCookieHeader(auth.PLATFORM_COOKIE, token, auth.PLATFORM_TTL_SEC, c.req.raw.headers, c.req.url);
    return jsonWithCookies({ ok: true, admin }, 201, [ck]);
  });

  app.post('/api/platform/auth/login', async (c) => {
    const payload = await readJsonBody(c);
    const { admin, token } = await auth.loginAdmin(
      rt.db,
      String(payload.username || ''),
      String(payload.password || ''),
      auth.getClientIp(c.req.raw.headers),
      c.req.header('user-agent') || '',
    );
    const ck = auth.buildCookieHeader(auth.PLATFORM_COOKIE, token, auth.PLATFORM_TTL_SEC, c.req.raw.headers, c.req.url);
    return jsonWithCookies({ ok: true, admin }, 200, [ck]);
  });

  app.post('/api/platform/auth/logout', async (c) => {
    const cookies = auth.parseCookies(c.req.raw.headers);
    await auth.logoutSession(rt.db, cookies[auth.PLATFORM_COOKIE] || '', 'platform');
    const ck = auth.clearCookieHeader(auth.PLATFORM_COOKIE, c.req.raw.headers, c.req.url);
    return jsonWithCookies({ ok: true }, 200, [ck]);
  });

  app.get('/api/platform/overview', async (c) => {
    await requirePlatform(c);
    return jsonWithCookies(await platform.getPlatformOverview(rt.db, rt.getLanUrls(getBaseUrl(c))));
  });

  app.get('/api/platform/families', async (c) => {
    await requirePlatform(c);
    return jsonWithCookies({
      families: await platform.listFamiliesMasked(
        rt.db,
        c.req.query('search') || '',
        c.req.query('status') || '',
        { maskContact: false, includeIntegrationStatus: true },
      ),
    });
  });

  app.get('/api/platform/families/learners', async (c) => {
    await requirePlatform(c);
    const fid = (c.req.query('family_id') || '').trim();
    if (!fid) throw new BadRequestError('必须指定 family_id');
    return jsonWithCookies({
      ok: true,
      family_id: fid,
      learners: await platform.listFamilyLearnersWithStats(rt.db, fid),
    });
  });

  app.post('/api/platform/families/status', async (c) => {
    const admin = await requirePlatform(c);
    const payload = await readJsonBody(c);
    const family = await platform.setFamilyStatus(
      rt.db,
      String(payload.family_id || payload.id || ''),
      String(payload.status || ''),
      { actor: `platform:${admin.username}`, ip: auth.getClientIp(c.req.raw.headers) },
    );
    return jsonWithCookies({ ok: true, family });
  });

  app.get('/api/platform/cms', async (c) => {
    await requirePlatform(c);
    const stages = await platform.listCmsStages(rt.db, true);
    return jsonWithCookies({
      stages,
      age_stages: stages,
      islands: await platform.getCmsIslands(rt.db, true),
      items: await platform.listCmsItems(rt.db, { includeDisabled: true }),
      valid_modules: [...learning.VALID_MODULES],
    });
  });

  app.get('/api/platform/cms/export', async (c) => {
    await requirePlatform(c);
    return jsonWithCookies(await platform.exportCurriculumPack(rt.db));
  });

  app.post('/api/platform/cms/stage', async (c) => {
    const admin = await requirePlatform(c);
    const payload = await readJsonBody(c);
    return jsonWithCookies({ ok: true, stage: await platform.upsertStage(rt.db, payload, `platform:${admin.username}`) });
  });

  app.post('/api/platform/cms/stage/delete', async (c) => {
    const admin = await requirePlatform(c);
    const payload = await readJsonBody(c);
    return jsonWithCookies({ ok: true, ...(await platform.deleteStage(rt.db, String(payload.id || ''), `platform:${admin.username}`)) });
  });

  app.post('/api/platform/cms/island', async (c) => {
    const admin = await requirePlatform(c);
    const payload = await readJsonBody(c);
    const island = await platform.upsertIsland(rt.db, payload, `platform:${admin.username}`);
    return jsonWithCookies({ ok: true, island, islands: await platform.getCmsIslands(rt.db, true) });
  });

  app.post('/api/platform/cms/island/delete', async (c) => {
    const admin = await requirePlatform(c);
    const payload = await readJsonBody(c);
    return jsonWithCookies({ ok: true, ...(await platform.deleteIsland(rt.db, String(payload.id || payload.island_id || ''), `platform:${admin.username}`)) });
  });

  app.post('/api/platform/cms/node', async (c) => {
    const admin = await requirePlatform(c);
    const payload = await readJsonBody(c);
    return jsonWithCookies({ ok: true, node: await platform.upsertNode(rt.db, payload, `platform:${admin.username}`) });
  });

  app.post('/api/platform/cms/node/delete', async (c) => {
    const admin = await requirePlatform(c);
    const payload = await readJsonBody(c);
    return jsonWithCookies({ ok: true, ...(await platform.deleteNode(rt.db, String(payload.id || payload.node_id || ''), `platform:${admin.username}`)) });
  });

  app.post('/api/platform/cms/item', async (c) => {
    const admin = await requirePlatform(c);
    const payload = await readJsonBody(c);
    return jsonWithCookies({ ok: true, item: await platform.upsertCmsItem(rt.db, payload, `platform:${admin.username}`) });
  });

  app.post('/api/platform/cms/item/delete', async (c) => {
    const admin = await requirePlatform(c);
    const payload = await readJsonBody(c);
    return jsonWithCookies({ ok: true, ...(await platform.deleteCmsItem(rt.db, String(payload.item_key || payload.key || ''), `platform:${admin.username}`)) });
  });

  app.post('/api/platform/cms/import', async (c) => {
    const admin = await requirePlatform(c);
    const payload = await readJsonBody(c, MAX_ADMIN_SETTINGS_BYTES);
    return jsonWithCookies({ ok: true, imported: await platform.importCurriculumPack(rt.db, payload, `platform:${admin.username}`) });
  });

  app.get('/api/platform/feedback', async (c) => {
    await requirePlatform(c);
    return jsonWithCookies({
      threads: await familySvc.listFeedbackThreads(rt.db, {
        status: (c.req.query('status') || '').trim(),
        maskFamilyEmail: true,
      }),
    });
  });

  app.post('/api/platform/feedback/reply', async (c) => {
    const admin = await requirePlatform(c);
    const payload = await readJsonBody(c);
    const thread = await familySvc.replyFeedbackThread(
      rt.db,
      Number(payload.thread_id || 0),
      String(payload.content || ''),
      {
        senderRole: 'platform',
        senderName: String(payload.sender_name || admin.display_name || '平台团队'),
        ip: auth.getClientIp(c.req.raw.headers),
      },
    );
    return jsonWithCookies({ ok: true, thread }, 201);
  });

  app.post('/api/platform/feedback/status', async (c) => {
    const admin = await requirePlatform(c);
    const payload = await readJsonBody(c);
    const thread = await platform.updateFeedbackStatus(
      rt.db,
      Number(payload.thread_id || 0),
      String(payload.status || ''),
      { actor: `platform:${admin.username}`, ip: auth.getClientIp(c.req.raw.headers) },
    );
    return jsonWithCookies({ ok: true, thread });
  });

  app.get('/api/platform/outbox', async (c) => {
    await requirePlatform(c);
    return jsonWithCookies({ outbox: await auth.listEmailOutbox(rt.db, Number(c.req.query('limit') || '100') || 100) });
  });

  app.get('/api/platform/settings', async (c) => {
    await requirePlatform(c);
    return jsonWithCookies({ settings: await platform.getPlatformSettings(rt.db) });
  });

  app.post('/api/platform/settings', async (c) => {
    const admin = await requirePlatform(c);
    const payload = await readJsonBody(c, MAX_ADMIN_SETTINGS_BYTES);
    const settings = await platform.updateSiteSettings(rt.db, payload, {
      actor: `platform:${admin.username}`,
      ip: auth.getClientIp(c.req.raw.headers),
    });
    return jsonWithCookies({ ok: true, settings });
  });

  app.get('/api/platform/agent-api', async (c) => {
    await requirePlatform(c);
    const cfg = await platform.getPlatformAgentApiConfig(rt.db);
    return jsonWithCookies({ config: cfg, guide: platform.buildAgentGuide(getBaseUrl(c), cfg.has_token, 'platform') });
  });

  app.post('/api/platform/agent-api', async (c) => {
    const admin = await requirePlatform(c);
    const payload = await readJsonBody(c);
    const cfg = await platform.updatePlatformAgentApiConfig(rt.db, payload, {
      actor: `platform:${admin.username}`,
      ip: auth.getClientIp(c.req.raw.headers),
    });
    return jsonWithCookies({ ok: true, config: cfg, guide: platform.buildAgentGuide(getBaseUrl(c), Boolean(cfg.has_token), 'platform') });
  });

  app.get('/api/platform/ops-logs', async (c) => {
    await requirePlatform(c);
    return jsonWithCookies({
      logs: await platform.listOpsLogs(rt.db, {
        limit: Number(c.req.query('limit') || '100') || 100,
        actionPrefix: (c.req.query('action') || '').trim(),
        scope: (c.req.query('scope') || '').trim(),
      }),
    });
  });

  // ==================== Dual-Scope Agent APIs ====================
  app.get('/api/agent/guide', (c) => {
    return jsonWithCookies(platform.buildAgentGuide(getBaseUrl(c), true, 'family'));
  });

  const requireAgent = async (c: Context) => {
    const check = await platform.verifyAgentPrincipal(rt.db, c.req.raw.headers);
    if (!check.ok) throw check.status === 403 ? new ForbiddenError(check.error) : new AuthError(check.error);
    return check.principal;
  };

  app.get('/api/agent/learners', async (c) => {
    const p = await requireAgent(c);
    if (p.scope === 'platform') {
      return jsonWithCookies({ scope: 'platform', families: await platform.listFamiliesMasked(rt.db) });
    }
    return jsonWithCookies({
      scope: 'family',
      family: await familySvc.getFamily(rt.db, p.family_id!),
      learners: await familySvc.listLearnersFull(rt.db, { includeArchived: false, familyId: p.family_id! }),
    });
  });

  app.get('/api/agent/analysis', async (c) => {
    const p = await requireAgent(c);
    if (p.scope !== 'family') throw new ForbiddenError('平台 Token 不得读取各家庭私密学习分析包');
    let lid = (c.req.query('learner') || '').trim();
    if (!lid) {
      const ls = await learning.listLearners(rt.db, { includeArchived: false, familyId: p.family_id! });
      lid = ls[0] ? String(ls[0].id) : '';
    }
    return jsonWithCookies(await familySvc.buildAiAnalysisPacket(rt.db, lid, Number(c.req.query('days') || '7') || 7, p.family_id!));
  });

  app.get('/api/agent/coaching-reports', async (c) => {
    const p = await requireAgent(c);
    if (p.scope !== 'family') throw new ForbiddenError('平台 Token 不得读取各家庭辅导报告');
    return jsonWithCookies({
      reports: await familySvc.listAiCoachingReports(rt.db, {
        familyId: p.family_id!,
        learnerId: (c.req.query('learner') || '').trim(),
      }),
    });
  });

  app.post('/api/agent/coaching-reports', async (c) => {
    const p = await requireAgent(c);
    if (p.scope !== 'family') throw new ForbiddenError('平台 Token 不得写入家庭辅导报告');
    const payload = await readJsonBody(c);
    const report = await familySvc.createAiCoachingReport(rt.db, payload, {
      familyId: p.family_id!,
      actor: 'family-agent',
      ip: auth.getClientIp(c.req.raw.headers),
    });
    return jsonWithCookies({ ok: true, report }, 201);
  });

  app.get('/api/agent/cms', async (c) => {
    const p = await requireAgent(c);
    return jsonWithCookies({
      islands: await platform.getCmsIslands(rt.db, p.scope === 'platform'),
      items: await platform.listCmsItems(rt.db, { includeDisabled: p.scope === 'platform' }),
    });
  });

  app.post('/api/agent/cms/island', async (c) => {
    const p = await requireAgent(c);
    if (p.scope !== 'platform') throw new ForbiddenError('仅平台 Token 可修改公共课程 CMS');
    return jsonWithCookies({ ok: true, island: await platform.upsertIsland(rt.db, await readJsonBody(c), 'platform-agent') });
  });

  app.post('/api/agent/cms/node', async (c) => {
    const p = await requireAgent(c);
    if (p.scope !== 'platform') throw new ForbiddenError('仅平台 Token 可修改公共课程 CMS');
    return jsonWithCookies({ ok: true, node: await platform.upsertNode(rt.db, await readJsonBody(c), 'platform-agent') });
  });

  app.post('/api/agent/cms/item', async (c) => {
    const p = await requireAgent(c);
    if (p.scope !== 'platform') throw new ForbiddenError('仅平台 Token 可修改公共课程 CMS');
    return jsonWithCookies({ ok: true, item: await platform.upsertCmsItem(rt.db, await readJsonBody(c), 'platform-agent') });
  });

  app.get('/api/agent/feedback', async (c) => {
    const p = await requireAgent(c);
    if (p.scope === 'platform') {
      return jsonWithCookies({ threads: await familySvc.listFeedbackThreads(rt.db, { status: c.req.query('status') || '', maskFamilyEmail: true }) });
    }
    return jsonWithCookies({ threads: await familySvc.listFeedbackThreads(rt.db, { status: c.req.query('status') || '', familyId: p.family_id! }) });
  });

  app.post('/api/agent/feedback/reply', async (c) => {
    const p = await requireAgent(c);
    if (p.scope !== 'platform') throw new ForbiddenError('家庭 Token 无权以平台身份回复留言');
    const payload = await readJsonBody(c);
    const thread = await familySvc.replyFeedbackThread(
      rt.db,
      Number(payload.thread_id || 0),
      String(payload.content || ''),
      {
        senderRole: 'platform',
        senderName: String(payload.sender_name || 'AI 平台助手'),
        ip: auth.getClientIp(c.req.raw.headers),
      },
    );
    return jsonWithCookies({ ok: true, thread }, 201);
  });

  app.all('/api/*', () => jsonWithCookies({ error: 'API 不存在' }, 404));

  // Static asset catch-all
  app.get('*', (c) => serveMappedAsset(c, new URL(c.req.url).pathname));

  return app;
}
