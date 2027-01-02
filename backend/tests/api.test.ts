import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { verifyPassword } from '../src/lib/crypto';
import { ALL_GAME_HANZI, ALL_HANZI_ITEMS, GRADE1_GAME_HANZI } from '../src/lib/content';
import { buildLearnerProgression, computeLevelFromStars } from '../src/lib/progression';
import { estimateMinutes } from '../src/services/learning';
import { daysAgoIso } from '../src/lib/time';
import { createNodeServerApp } from '../src/node-server';

describe('Manman Academy TypeScript Backend API', () => {
  let tmpDir: string;
  let dbPath: string;
  let ctx: ReturnType<typeof createNodeServerApp>;

  const req = async (
    method: string,
    urlPath: string,
    body?: unknown,
    headers: Record<string, string> = {},
  ) => {
    const hdrs = new Headers(headers);
    let bodyStr: string | undefined;
    if (body !== undefined) {
      hdrs.set('Content-Type', 'application/json');
      bodyStr = JSON.stringify(body);
    }
    const res = await ctx.app.fetch(
      new Request(`http://127.0.0.1:8788${urlPath}`, {
        method,
        headers: hdrs,
        body: bodyStr,
      }),
    );
    const text = await res.text();
    let json: Record<string, unknown> | null = null;
    try {
      json = JSON.parse(text);
    } catch {
      // non-json response (HTML / CSS / JS)
    }
    return { status: res.status, text, json, headers: res.headers };
  };

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'manman-ts-test-'));
    dbPath = path.join(tmpDir, 'test.db');
    ctx = createNodeServerApp({ dbPath, port: 8788, allowUnclaimedDefault: false });
  });

  afterEach(() => {
    ctx.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('supports public-safe routing, static assets, and health', async () => {
    const h = await req('GET', '/api/edu/health');
    assert.equal(h.status, 200);
    assert.equal(h.json?.ok, true);
    assert.equal(h.json?.service, 'manman_academy');
    assert.equal(h.json?.runtime, 'node');
    assert.equal(h.json?.audio_count, 568);
    assert.equal(h.json?.allow_unclaimed_default, false);

    // Unauthenticated `/` returns landing page; `/api/edu/bootstrap` returns 401
    const home = await req('GET', '/');
    assert.equal(home.status, 200);
    assert.ok(home.text.includes('慢慢学院'));
    assert.ok(home.text.includes('registerForm'));

    const homeAlias = await req('GET', '/home');
    assert.equal(homeAlias.status, 200);
    assert.ok(homeAlias.text.includes('慢慢学院'));
    assert.ok(homeAlias.text.includes('registerForm'));

    const boot = await req('GET', '/api/edu/bootstrap');
    assert.equal(boot.status, 401);

    // Real assets & traversal protection
    for (const p of ['/landing/landing.js', '/app.js', '/art/mascot-truck.svg', '/art/icon-192.png', '/art/icon-512.png', '/manifest.json', '/audio/manifest.json', '/vendor/hanzi-writer.min.js', '/assets/metric-help.js', '/assets/metric-help.css', '/assets/i18n.js', '/assets/i18n.css']) {
      const r = await req('GET', p);
      assert.equal(r.status, 200, `asset failed: ${p}`);
      if (p.startsWith('/assets/metric-help.') || p.startsWith('/assets/i18n.')) {
        assert.ok((r.headers.get('cache-control') || '').includes('no-cache'), `expected no-cache for ${p}`);
      }
    }
    const playHtml = await req('GET', '/play/');
    assert.equal(playHtml.status, 200);
    assert.ok(!playHtml.text.includes('id="langToggleBtn"'), '/play/ must not expose a top-right langToggleBtn');
    assert.ok(playHtml.text.includes('play-lang-row'), '/play/ must retain language switcher inside Settings modal');
    const trav1 = await req('GET', '/%2e%2e/package.json');
    assert.ok(trav1.status === 403 || trav1.status === 404, `expected 403/404, got ${trav1.status}`);
    const trav2 = await req('GET', '/%252e%252e/package.json');
    assert.equal(trav2.status, 403);
    assert.ok(!trav1.text.includes('"hono"') && !trav2.text.includes('"hono"'));
  });

  it('handles S1/S2/S3 registration, straight-to-play home, and multi-family isolation', async () => {
    // Register S1 family
    const r1 = await req('POST', '/api/family/auth/register', {
      name: '芽芽之家',
      email: 'yaya@example.com',
      password: 'password123',
      child_name: '小芽',
      age_stage: 'sprout_1_3',
    });
    assert.equal(r1.status, 201);
    const ck1 = (r1.headers.get('set-cookie') || '').split(';')[0];
    assert.ok(ck1.startsWith('fe_family_sid='));

    // Signed-in `/` serves play home; `/about` still serves landing
    const playHome = await req('GET', '/', undefined, { Cookie: ck1 });
    assert.equal(playHome.status, 200);
    assert.ok(playHome.text.includes('world-stage'));

    const about = await req('GET', '/about', undefined, { Cookie: ck1 });
    assert.equal(about.status, 200);
    assert.ok(about.text.includes('registerForm'));

    const homeAuthed = await req('GET', '/home', undefined, { Cookie: ck1 });
    assert.equal(homeAuthed.status, 200);
    assert.ok(homeAuthed.text.includes('registerForm'));

    const boot1 = await req('GET', '/api/edu/bootstrap', undefined, { Cookie: ck1 });
    assert.equal(boot1.status, 200);
    const l1 = boot1.json?.learner as Record<string, unknown>;
    assert.equal(l1.age_stage, 'sprout_1_3');
    assert.equal(l1.experience_mode, 'toybox');

    // Register S2 family
    const r2 = await req('POST', '/api/family/auth/register', {
      name: '青松之家',
      email: 'qingsong@example.com',
      password: 'password456',
      child_name: '小松',
      age_stage: 'preschool_3_6',
    });
    assert.equal(r2.status, 201);
    const ck2 = (r2.headers.get('set-cookie') || '').split(';')[0];

    // Cross-family access forbidden
    const cross = await req(
      'POST',
      '/api/edu/attempt',
      { learner_id: l1.id, module: 'math', item_key: '1+1', is_correct: true, independence: 'independent' },
      { Cookie: ck2 },
    );
    assert.equal(cross.status, 403);

    // Invalid age_stage rejected
    const bad = await req('POST', '/api/family/auth/register', {
      name: '错误阶段',
      email: 'bad@example.com',
      password: 'password789',
      age_stage: 'invalid_x',
    });
    assert.equal(bad.status, 400);

    // Learning attempt + note + print sheet + reset
    const boot2 = await req('GET', '/api/edu/bootstrap', undefined, { Cookie: ck2 });
    const l2Id = String((boot2.json?.learner as Record<string, unknown>).id);
    const att = await req(
      'POST',
      '/api/edu/attempt',
      { learner_id: l2Id, module: 'break10', item_key: '11-9', item_label: '11-9', is_correct: true, independence: 'independent' },
      { Cookie: ck2 },
    );
    assert.equal(att.status, 201);

    const ps = await req('GET', `/api/edu/print-sheet?learner=${encodeURIComponent(l2Id)}&chars=火,方`, undefined, { Cookie: ck2 });
    assert.equal(ps.status, 200);
    assert.ok(ps.text.includes('慢慢学院'));

    const rst = await req('POST', '/api/edu/learner/reset', { learner_id: l2Id }, { Cookie: ck2 });
    assert.equal(rst.status, 200);

    // Logout clears access
    await req('POST', '/api/family/auth/logout', {}, { Cookie: ck2 });
    const afterLogout = await req('GET', '/api/edu/bootstrap', undefined, { Cookie: ck2 });
    assert.equal(afterLogout.status, 401);
  });

  it('supports platform setup, dual-scope agent tokens, CMS, and family disable revocation', async () => {
    // Platform setup once
    const setup = await req('POST', '/api/platform/auth/setup', { username: 'admin', password: 'adminPassword1' });
    assert.equal(setup.status, 201);
    const pCk = (setup.headers.get('set-cookie') || '').split(';')[0];

    const setup2 = await req('POST', '/api/platform/auth/setup', { username: 'admin2', password: 'adminPassword2' });
    assert.equal(setup2.status, 403);

    // Register family & generate fef_ token
    const reg = await req('POST', '/api/family/auth/register', {
      name: '阳光家',
      email: 'sun@example.com',
      password: 'sunPassword1',
      child_name: '小阳',
      age_stage: 'primary_low_6_8',
    });
    const fCk = (reg.headers.get('set-cookie') || '').split(';')[0];
    const famId = String((reg.json?.family as Record<string, unknown>).id);

    const fInt = await req('POST', '/api/family/integrations', { regenerate_token: true }, { Cookie: fCk });
    const fefTok = String((fInt.json?.config as Record<string, unknown>).new_token);
    assert.ok(fefTok.startsWith('fef_'));

    // Generate platform fep_ token
    const pInt = await req('POST', '/api/platform/agent-api', { regenerate_token: true }, { Cookie: pCk });
    const fepTok = String((pInt.json?.config as Record<string, unknown>).new_token);
    assert.ok(fepTok.startsWith('fep_'));

    // Dual-scope isolation: fef cannot edit CMS; fep cannot read private family analysis
    const badCms = await req('POST', '/api/agent/cms/item', { module: 'ai', item_key: 'x', title: 'x' }, { Authorization: `Bearer ${fefTok}` });
    assert.equal(badCms.status, 403);
    const badAnalysis = await req('GET', '/api/agent/analysis', undefined, { Authorization: `Bearer ${fepTok}` });
    assert.equal(badAnalysis.status, 403);
    const okLearners = await req('GET', '/api/agent/learners', undefined, { Authorization: `Bearer ${fefTok}` });
    assert.equal(okLearners.status, 200);

    // Disable family revokes its active session
    const dis = await req('POST', '/api/platform/families/status', { family_id: famId, status: 'disabled' }, { Cookie: pCk });
    assert.equal(dis.status, 200);
    const revoked = await req('GET', '/api/family/overview', undefined, { Cookie: fCk });
    assert.equal(revoked.status, 401);
  });

  it('verifies legacy 200,000-iteration PBKDF2 Python hashes on Node runtime', async () => {
    const salt = crypto.randomBytes(16);
    const dk = crypto.pbkdf2Sync('oldFamilyPass!', salt, 200_000, 32, 'sha256');
    const legacyHash = `pbkdf2_sha256$200000$${salt.toString('hex')}$${dk.toString('hex')}`;
    assert.equal(await verifyPassword('oldFamilyPass!', legacyHash), true);
    assert.equal(await verifyPassword('wrongPass!', legacyHash), false);
  });

  it('resumes only an active child of the signed-in family without changing the default', async () => {
    const register = async (name: string, email: string) => {
      const res = await req('POST', '/api/family/auth/register', {
        name: name + '之家', email, password: 'password123', child_name: name, age_stage: 'primary_low_6_8',
      });
      assert.equal(res.status, 201);
      return { Cookie: (res.headers.get('set-cookie') || '').split(';')[0] };
    };
    const family = await register('小云', 'resume@example.com');
    const other = await register('小雨', 'resume-other@example.com');
    const child = { name: '小风', role: 'child', age_stage: 'preschool_3_6', sort_order: 90 };
    const created = await req('POST', '/api/family/learners', child, family);
    const id = String((created.json?.learner as Record<string, unknown>).id);
    const resume = '/api/edu/bootstrap?resume_child=' + encodeURIComponent(id);
    assert.equal((await req('GET', resume)).status, 401);

    const bootstrap = async (url: string, headers = family) => {
      const res = await req('GET', url, undefined, headers);
      assert.equal(res.status, 200);
      assert.equal(res.json?.simulating, null);
      return res.json?.learner as Record<string, unknown>;
    };
    const restored = await bootstrap(resume);
    assert.equal(restored.id, id);
    assert.equal(restored.age_stage, child.age_stage);
    assert.equal((await bootstrap(resume, other)).name, '小雨');
    const first = await bootstrap('/api/edu/bootstrap');
    assert.equal(first.name, '小云');
    assert.equal((await bootstrap(resume + '&learner=' + first.id)).id, first.id);

    const archived = await req('POST', '/api/family/learners', { ...child, id, archived: true }, family);
    assert.equal(archived.status, 200);
    assert.equal((await bootstrap(resume)).id, first.id);
  });

  it('supports per-child default visual_style and companion selection in family admin', async () => {
    const r1 = await req('POST', '/api/family/auth/register', {
      name: '星河之家',
      email: 'xinghe@example.com',
      password: 'password123',
      child_name: '大宝',
      age_stage: 'primary_low_6_8',
    });
    assert.equal(r1.status, 201);
    const ck1 = (r1.headers.get('set-cookie') || '').split(';')[0];

    const r2 = await req('POST', '/api/family/auth/register', {
      name: '白云之家',
      email: 'baiyun@example.com',
      password: 'password456',
      child_name: '小白',
      age_stage: 'preschool_3_6',
    });
    assert.equal(r2.status, 201);
    const ck2 = (r2.headers.get('set-cookie') || '').split(';')[0];

    // overview exposes visual_styles & companions catalog
    const ov = await req('GET', '/api/family/overview', undefined, { Cookie: ck1 });
    assert.equal(ov.status, 200);
    const styles = ov.json?.visual_styles as Array<Record<string, unknown>>;
    const comps = ov.json?.companions as Array<Record<string, unknown>>;
    assert.ok(Array.isArray(styles) && styles.some((s) => s.id === 'candy'));
    assert.ok(Array.isArray(comps) && comps.some((c) => c.id === 'mengke'));
    const kid1 = ((ov.json?.learners as Array<Record<string, unknown>>) || [])[0];
    const kid1Id = String(kid1.id);

    // Create 2nd child with explicit candy + mengke
    const createKid2 = await req(
      'POST',
      '/api/family/learners',
      {
        name: '二宝',
        role: 'child',
        age_stage: 'preschool_3_6',
        visual_style: 'candy',
        companion: 'mengke',
      },
      { Cookie: ck1 },
    );
    assert.equal(createKid2.status, 200);
    const kid2 = createKid2.json?.learner as Record<string, unknown>;
    const kid2Id = String(kid2.id);
    assert.equal(kid2.visual_style, 'candy');
    assert.equal(kid2.companion, 'mengke');

    // Child bootstrap immediately reflects configured default style & companion
    const bootKid2 = await req('GET', `/api/edu/bootstrap?learner=${encodeURIComponent(kid2Id)}`, undefined, { Cookie: ck1 });
    assert.equal(bootKid2.status, 200);
    assert.equal((bootKid2.json?.learner as Record<string, unknown>).visual_style, 'candy');
    assert.equal((bootKid2.json?.learner as Record<string, unknown>).companion, 'mengke');

    // Quick-switch kid1 via /api/family/learner-appearance without affecting kid2
    const sw = await req(
      'POST',
      '/api/family/learner-appearance',
      { learner_id: kid1Id, visual_style: 'candy' },
      { Cookie: ck1 },
    );
    assert.equal(sw.status, 200);
    assert.equal((sw.json?.learner as Record<string, unknown>).visual_style, 'candy');
    const bootKid1 = await req('GET', `/api/edu/bootstrap?learner=${encodeURIComponent(kid1Id)}`, undefined, { Cookie: ck1 });
    assert.equal((bootKid1.json?.learner as Record<string, unknown>).visual_style, 'candy');

    // Updating unrelated fields without visual_style/companion preserves existing values
    const keep = await req(
      'POST',
      '/api/family/learners',
      { id: kid2Id, name: '二宝改名', role: 'child', age_stage: 'preschool_3_6' },
      { Cookie: ck1 },
    );
    assert.equal(keep.status, 200);
    assert.equal((keep.json?.learner as Record<string, unknown>).visual_style, 'candy');
    assert.equal((keep.json?.learner as Record<string, unknown>).companion, 'mengke');

    // Validation & cross-family isolation
    const badStyle = await req(
      'POST',
      '/api/family/learner-appearance',
      { learner_id: kid1Id, visual_style: 'neon_unknown' },
      { Cookie: ck1 },
    );
    assert.equal(badStyle.status, 400);
    const badCreate = await req(
      'POST',
      '/api/family/learners',
      { name: '三宝', companion: 'bad_bot' },
      { Cookie: ck1 },
    );
    assert.equal(badCreate.status, 400);
    const emptySwitch = await req(
      'POST',
      '/api/family/learner-appearance',
      { learner_id: kid1Id },
      { Cookie: ck1 },
    );
    assert.equal(emptySwitch.status, 400);
    const crossSwitch = await req(
      'POST',
      '/api/family/learner-appearance',
      { learner_id: kid1Id, companion: 'mengke' },
      { Cookie: ck2 },
    );
    assert.equal(crossSwitch.status, 403);
  });

  it('shows family integration states to admins without sharing credentials or creating missing settings', async () => {
    const setup = await req('POST', '/api/platform/auth/setup', { username: 'admin', password: 'adminPassword1' });
    const admin = { Cookie: (setup.headers.get('set-cookie') || '').split(';')[0] };
    const reg = await req('POST', '/api/family/auth/register', {
      name: '测试家庭', email: 'status@example.com', password: 'password123', child_name: '小风',
    });
    const family = { Cookie: (reg.headers.get('set-cookie') || '').split(';')[0] };
    const id = String((reg.json?.family as Record<string, unknown>).id);
    const url = '/api/platform/families?status=active&search=status%40example.com';
    assert.equal((await req('GET', url, undefined, family)).status, 401);
    const verify = async (agent: string, llm: string) => {
      const res = await req('GET', url, undefined, admin);
      assert.equal(res.status, 200);
      const rows = res.json?.families as Array<Record<string, unknown>>;
      assert.equal(rows.length, 1);
      assert.equal(rows[0].agent_api_status, agent);
      assert.equal(rows[0].llm_status, llm);
      assert.doesNotMatch(res.text, /token_hash|token_preview|llm_api_key|llm_base_url|llm_model|fef_|private-example/);
    };
    const configure = async (payload: Record<string, unknown>) => {
      const res = await req('POST', '/api/family/integrations', payload, family);
      assert.equal(res.status, 200);
    };
    await verify('pending_token', 'unconfigured');
    await configure({ regenerate_token: true, llm_base_url: 'https://private-example.invalid/v1' });
    await verify('enabled', 'incomplete');
    await configure({ enabled: false, llm_model: 'private-example-model' });
    await verify('disabled', 'configured');
    await configure({ enabled: true, clear_token: true, llm_api_key: 'private-example-key' });
    await verify('pending_token', 'configured');
    await ctx.db.run('DELETE FROM family_integrations WHERE family_id = ?', [id]);
    await verify('unconfigured', 'unconfigured');
    assert.equal(await ctx.db.first('SELECT family_id FROM family_integrations WHERE family_id = ?', [id]), null);
  });

  it('exposes unmasked contact info and per-learner statistics to platform admin only', async () => {
    const setup = await req('POST', '/api/platform/auth/setup', { username: 'admin', password: 'adminPassword1' });
    assert.equal(setup.status, 201);
    const pCk = (setup.headers.get('set-cookie') || '').split(';')[0];

    const reg = await req('POST', '/api/family/auth/register', {
      name: '清风之家',
      email: 'qingfeng@example.com',
      phone: '13800138000',
      password: 'password123',
      child_name: '小风',
      age_stage: 'preschool_3_6',
    });
    assert.equal(reg.status, 201);
    const fCk = (reg.headers.get('set-cookie') || '').split(';')[0];
    const famId = String((reg.json?.family as Record<string, unknown>).id);
    const boot = await req('GET', '/api/edu/bootstrap', undefined, { Cookie: fCk });
    const lrId = String((boot.json?.learner as Record<string, unknown>).id);

    // Record 2 attempts (1 correct+independent, 1 wrong+guided) and 1 event
    await req(
      'POST',
      '/api/edu/attempt',
      { learner_id: lrId, module: 'math', item_key: '1+1', is_correct: true, independence: 'independent' },
      { Cookie: fCk },
    );
    await req(
      'POST',
      '/api/edu/attempt',
      { learner_id: lrId, module: 'math', item_key: '2+2', is_correct: false, independence: 'guided' },
      { Cookie: fCk },
    );
    await req(
      'POST',
      '/api/edu/event',
      { learner_id: lrId, event_type: 'island_open', island_id: 'math' },
      { Cookie: fCk },
    );

    // Platform list returns unmasked email & phone and supports searching by email/phone
    const listRes = await req('GET', '/api/platform/families', undefined, { Cookie: pCk });
    assert.equal(listRes.status, 200);
    const fams = listRes.json?.families as Array<Record<string, unknown>>;
    const target = fams.find((f) => f.id === famId);
    assert.equal(target?.email, 'qingfeng@example.com');
    assert.equal(target?.phone, '13800138000');

    const byPhone = await req('GET', '/api/platform/families?search=13800138000', undefined, { Cookie: pCk });
    assert.equal((byPhone.json?.families as Array<Record<string, unknown>>).length, 1);

    // Platform child stats endpoint
    const kidsRes = await req('GET', `/api/platform/families/learners?family_id=${encodeURIComponent(famId)}`, undefined, { Cookie: pCk });
    assert.equal(kidsRes.status, 200);
    const learners = kidsRes.json?.learners as Array<Record<string, unknown>>;
    assert.equal(learners.length, 1);
    assert.equal(learners[0].name, '小风');
    assert.equal(learners[0].level, 1);
    assert.equal(learners[0].total_stars, 0); // The second attempt offset the first star.
    assert.equal(learners[0].attempts_count, 2);
    assert.equal(learners[0].correct_count, 1);
    assert.equal(learners[0].accuracy_rate, 50);
    assert.equal(learners[0].independent_count, 1);
    assert.equal(learners[0].independence_rate, 50);
    assert.equal(learners[0].recent_7d_attempts, 2);
    assert.equal(learners[0].active_days, 1);
    assert.equal(learners[0].events_count, 1);
    assert.ok(String(learners[0].last_active_at || '').length > 0);

    // Family cookie or guest cannot access platform learners endpoint
    assert.equal((await req('GET', `/api/platform/families/learners?family_id=${encodeURIComponent(famId)}`)).status, 401);
    assert.equal((await req('GET', `/api/platform/families/learners?family_id=${encodeURIComponent(famId)}`, undefined, { Cookie: fCk })).status, 401);

    // External fep_ Agent API still returns masked email/phone
    const pInt = await req('POST', '/api/platform/agent-api', { regenerate_token: true }, { Cookie: pCk });
    const fepTok = String((pInt.json?.config as Record<string, unknown>).new_token);
    const agentRes = await req('GET', '/api/agent/learners', undefined, { Authorization: `Bearer ${fepTok}` });
    assert.equal(agentRes.status, 200);
    const agentTarget = ((agentRes.json?.families as Array<Record<string, unknown>>) || []).find((f) => f.id === famId);
    assert.notEqual(agentTarget?.email, 'qingfeng@example.com');
    assert.notEqual(agentTarget?.phone, '13800138000');
    assert.equal(agentTarget?.agent_api_status, undefined);
    assert.equal(agentTarget?.llm_status, undefined);

    // Family Agent Token analysis endpoint exposes exact read-only timing & module metrics
    const fInt = await req('POST', '/api/family/integrations', { regenerate_token: true }, { Cookie: fCk });
    assert.equal(fInt.status, 200);
    const fefTok = String((fInt.json?.config as Record<string, unknown>).new_token);
    const analysisRes = await req(
      'GET',
      `/api/agent/analysis?learner=${encodeURIComponent(lrId)}&days=7`,
      undefined,
      { Authorization: `Bearer ${fefTok}` },
    );
    assert.equal(analysisRes.status, 200);
    const packet = analysisRes.json?.packet as Record<string, unknown>;
    const stats = packet?.stats as Record<string, unknown>;
    assert.equal(stats.total_attempts, 2);
    assert.ok(Number(stats.estimated_minutes) > 0);
    assert.ok(Number(stats.today_minutes) > 0);
    assert.equal(stats.today_attempts, 2);
    assert.equal(stats.today_goal_minutes, 15);
    assert.ok(Number(stats.active_days) >= 1);
    assert.ok(String(stats.last_practice_at || '').length > 0);
    const mods = stats.modules as Array<Record<string, unknown>>;
    assert.equal(mods.length, 1);
    assert.equal(mods[0].module, 'math');
    assert.equal(mods[0].label, '数学岛');
    assert.equal(mods[0].independence_rate, 50);
    const weaks = stats.weak_items as Array<Record<string, unknown>>;
    assert.equal(weaks.length, 1);
    assert.equal(weaks[0].module_label, '数学岛');

    // Both dashboards count today and the previous six Shanghai dates.
    const boundaryAttempts = [
      ['1+1', daysAgoIso(7).slice(0, 10) + 'T23:59:59+08:00'],
      ['2+2', daysAgoIso(6).slice(0, 10) + 'T00:00:00+08:00'],
    ];
    for (const [key, timestamp] of boundaryAttempts) {
      await ctx.db.run('UPDATE attempts SET created_at = ? WHERE learner_id = ? AND item_key = ?', [timestamp, lrId, key]);
    }
    const platformStats = await req('GET', '/api/platform/families/learners?family_id=' + famId, undefined, { Cookie: pCk });
    const familyStats = await req('GET', '/api/family/learners', undefined, { Cookie: fCk });
    for (const response of [platformStats, familyStats]) {
      const kid = (response.json?.learners as Array<Record<string, unknown>>).find(l => l.id === lrId);
      assert.equal(kid?.recent_7d_attempts, 1);
      assert.equal(kid?.attempts_count, 2);
    }
  });

  it('provides per-learner analytics, period comparisons, notes, and recent 7d overview metrics with strict isolation', async () => {
    // Register family A with 2 children
    const regA = await req('POST', '/api/family/auth/register', {
      name: '晨曦之家',
      email: 'chenxi@example.com',
      password: 'password123',
      child_name: '乐乐',
      age_stage: 'primary_low_6_8',
    });
    assert.equal(regA.status, 201);
    const ckA = (regA.headers.get('set-cookie') || '').split(';')[0];

    const bootA = await req('GET', '/api/edu/bootstrap', undefined, { Cookie: ckA });
    const kid1Id = String((bootA.json?.learner as Record<string, unknown>).id);

    const kid2Res = await req(
      'POST',
      '/api/family/learners',
      { name: '安安', role: 'child', age_stage: 'preschool_3_6' },
      { Cookie: ckA },
    );
    const kid2Id = String((kid2Res.json?.learner as Record<string, unknown>).id);

    // Register family B for isolation checks
    const regB = await req('POST', '/api/family/auth/register', {
      name: '星月之家',
      email: 'xingyue@example.com',
      password: 'password456',
      child_name: '圆圆',
      age_stage: 'primary_low_6_8',
    });
    assert.equal(regB.status, 201);
    const ckB = (regB.headers.get('set-cookie') || '').split(';')[0];

    // Seed attempts across today, 2 days ago, and 10 days ago (prev 7d window)
    const shanghaiDayIso = (daysAgo: number, hh = '10:00:00') => {
      const shifted = new Date(Date.now() + 8 * 3600 * 1000 - daysAgo * 86400 * 1000);
      const y = shifted.getUTCFullYear();
      const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
      const d = String(shifted.getUTCDate()).padStart(2, '0');
      return `${y}-${m}-${d}T${hh}+08:00`;
    };

    const insertAttempt = async (
      learnerId: string,
      module: string,
      itemKey: string,
      itemLabel: string,
      isCorrect: number,
      independence: string,
      mistakes: number,
      responseMs: number,
      createdAt: string,
    ) => {
      await ctx.db.run(
        `INSERT INTO attempts (learner_id, module, item_key, item_label, is_correct, independence, mistakes_count, is_challenge, response_ms, detail_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, '{}', ?)`,
        [learnerId, module, itemKey, itemLabel, isCorrect, independence, mistakes, responseMs, createdAt],
      );
    };

    // Current 7d for kid1: 4 attempts (3 independent, 1 guided with mistakes)
    await insertAttempt(kid1Id, 'math', '8+5', '8+5', 1, 'independent', 0, 30000, shanghaiDayIso(0, '09:10:00'));
    await insertAttempt(kid1Id, 'math', '9+4', '9+4', 1, 'independent', 0, 40000, shanghaiDayIso(0, '09:12:00'));
    await insertAttempt(kid1Id, 'hanzi', '火', '火', 1, 'independent', 0, 50000, shanghaiDayIso(1, '19:00:00'));
    await insertAttempt(kid1Id, 'hanzi', '方', '方', 0, 'guided', 2, 60000, shanghaiDayIso(2, '19:05:00'));
    // Previous 7d for kid1: 2 attempts (1 independent, 1 hinted) => 50% independence rate
    await insertAttempt(kid1Id, 'math', '7+6', '7+6', 1, 'independent', 0, 30000, shanghaiDayIso(9, '18:00:00'));
    await insertAttempt(kid1Id, 'hanzi', '方', '方', 1, 'hinted', 1, 45000, shanghaiDayIso(10, '18:10:00'));
    // Current 7d for kid2: 1 attempt
    await insertAttempt(kid2Id, 'english', 'apple', 'apple', 1, 'independent', 0, 20000, shanghaiDayIso(0, '11:00:00'));

    // Event for eye rest completion
    await req(
      'POST',
      '/api/edu/event',
      { learner_id: kid1Id, event_type: 'eye_rest_complete', payload: { break_sec: 300 } },
      { Cookie: ckA },
    );

    // Parent note via new family endpoint
    const noteRes = await req(
      'POST',
      '/api/family/notes',
      { learner_id: kid1Id, module: 'hanzi', note: '写“方”字时提醒先点再横，孩子很快记住了。' },
      { Cookie: ckA },
    );
    assert.equal(noteRes.status, 201);
    assert.equal(noteRes.json?.ok, true);

    // Family overview exposes new recent_7d_* fields while retaining legacy fields
    const ov = await req('GET', '/api/family/overview', undefined, { Cookie: ckA });
    assert.equal(ov.status, 200);
    const learners = ov.json?.learners as Array<Record<string, unknown>>;
    const k1Ov = learners.find((l) => l.id === kid1Id)!;
    assert.equal(k1Ov.attempts_count, 6);
    assert.equal(k1Ov.recent_7d_attempts, 4);
    assert.equal(k1Ov.recent_7d_active_days, 3);
    assert.equal(k1Ov.recent_7d_independence_rate, 75);
    assert.ok(Number(k1Ov.recent_7d_minutes) > 0);
    assert.ok(String(k1Ov.last_active_at || '').length > 0);

    // Analytics endpoint (7d window)
    const an = await req(
      'GET',
      `/api/family/learner-analytics?learner=${encodeURIComponent(kid1Id)}&days=7`,
      undefined,
      { Cookie: ckA },
    );
    assert.equal(an.status, 200);
    const summary = an.json?.summary as Record<string, unknown>;
    const comp = an.json?.comparison as Record<string, unknown>;
    const trend = an.json?.daily_trend as Array<Record<string, unknown>>;
    const mods = an.json?.modules as Array<Record<string, unknown>>;
    const weaks = an.json?.weak_items as Array<Record<string, unknown>>;
    const notes = an.json?.parent_notes as Array<Record<string, unknown>>;
    const sibs = an.json?.siblings_overview as Array<Record<string, unknown>>;

    assert.equal(summary.total_attempts, 4);
    assert.equal(summary.today_attempts, 2);
    assert.equal(summary.active_days, 3);
    assert.equal(summary.streak_days, 3);
    assert.equal(summary.independence_rate, 75);
    assert.equal(summary.accuracy_rate, 75);
    assert.equal(summary.eye_rest_completed, 1);

    assert.equal(comp.prev_attempts, 2);
    assert.equal(comp.attempts_delta, 2);
    assert.equal(comp.attempts_change_pct, 100);
    assert.equal(comp.prev_independence_rate, 50);
    assert.equal(comp.independence_rate_delta, 25);

    assert.equal(trend.length, 7);
    assert.equal(trend[6].attempts, 2);
    assert.equal(trend[5].attempts, 1);
    assert.equal(trend[4].attempts, 1);
    assert.equal(trend[0].attempts, 0);
    assert.equal(trend[0].independence_rate, null);

    assert.equal(mods.length, 2);
    assert.equal(weaks.length, 1);
    assert.equal(weaks[0].item_key, '方');
    assert.equal(notes.length, 1);
    assert.equal(notes[0].module_label, '语文 · 写字');
    assert.equal(sibs.length, 2);

    // Strict auth & cross-family isolation
    assert.equal((await req('GET', `/api/family/learner-analytics?learner=${encodeURIComponent(kid1Id)}`)).status, 401);
    assert.equal((await req('GET', `/api/family/learner-analytics?learner=${encodeURIComponent(kid1Id)}`, undefined, { Cookie: ckB })).status, 403);
    assert.equal((await req('POST', '/api/family/notes', { learner_id: kid1Id, note: '越权测试' }, { Cookie: ckB })).status, 403);
  });

  it('toggles guardian mode cleanly and excludes guardian from siblings_overview', async () => {
    const reg = await req('POST', '/api/family/auth/register', {
      name: '清露之家',
      email: 'qinglu@example.com',
      password: 'password123',
      child_name: '朵朵',
      age_stage: 'primary_low_6_8',
    });
    assert.equal(reg.status, 201);
    const ck = (reg.headers.get('set-cookie') || '').split(';')[0];

    // Unauthenticated toggle rejected
    assert.equal((await req('POST', '/api/family/guardian-mode', { enabled: true })).status, 401);

    // Default off for newly registered family
    const ov0 = await req('GET', '/api/family/overview', undefined, { Cookie: ck });
    assert.equal(ov0.status, 200);
    assert.equal(ov0.json?.guardian_mode_enabled, false);

    // Enable guardian mode
    const onRes = await req('POST', '/api/family/guardian-mode', { enabled: true }, { Cookie: ck });
    assert.equal(onRes.status, 200);
    assert.equal(onRes.json?.guardian_mode_enabled, true);

    const ov1 = await req('GET', '/api/family/overview', undefined, { Cookie: ck });
    assert.equal(ov1.json?.guardian_mode_enabled, true);

    const bootOn = await req('GET', '/api/edu/bootstrap', undefined, { Cookie: ck });
    const bootOnLearners = bootOn.json?.learners as Array<Record<string, unknown>>;
    const guardian = bootOnLearners.find((l) => l.role === 'guardian');
    assert.ok(guardian);
    const resume = await req('GET', '/api/edu/bootstrap?resume_child=' + guardian.id, undefined, { Cookie: ck });
    assert.equal(resume.status, 200);
    assert.equal((resume.json?.learner as Record<string, unknown>).role, 'child');
    assert.equal(resume.json?.simulating, null);

    // Analytics siblings_overview must exclude guardian
    const an = await req('GET', '/api/family/learner-analytics?days=7', undefined, { Cookie: ck });
    assert.equal(an.status, 200);
    const sibs = an.json?.siblings_overview as Array<Record<string, unknown>>;
    assert.equal(sibs.length, 1);
    assert.equal(sibs.some((s) => s.role === 'guardian'), false);

    // Disable guardian mode
    const offRes = await req('POST', '/api/family/guardian-mode', { enabled: false }, { Cookie: ck });
    assert.equal(offRes.status, 200);
    assert.equal(offRes.json?.guardian_mode_enabled, false);

    const ov2 = await req('GET', '/api/family/overview', undefined, { Cookie: ck });
    assert.equal(ov2.json?.guardian_mode_enabled, false);

    const bootOff = await req('GET', '/api/edu/bootstrap', undefined, { Cookie: ck });
    const bootOffLearners = bootOff.json?.learners as Array<Record<string, unknown>>;
    assert.equal(bootOffLearners.some((l) => l.role === 'guardian'), false);
  });

  it('strictly isolates curriculum islands and nodes by stage with zero overlap', async () => {
    const setup = await req('POST', '/api/platform/auth/setup', { username: 'admin', password: 'adminPassword1' });
    assert.equal(setup.status, 201);
    const pCk = (setup.headers.get('set-cookie') || '').split(';')[0];

    const reg = await req('POST', '/api/family/auth/register', {
      name: '分龄之家',
      email: 'stages@example.com',
      password: 'password123',
      child_name: '小探',
      age_stage: 'sprout_1_3',
    });
    assert.equal(reg.status, 201);
    const fCk = (reg.headers.get('set-cookie') || '').split(';')[0];
    const boot0 = await req('GET', '/api/edu/bootstrap', undefined, { Cookie: fCk });
    const lid = String((boot0.json?.learner as Record<string, unknown>).id);

    const expected: Record<string, { islands: number; nodes: number }> = {
      sprout_1_3: { islands: 4, nodes: 4 },
      preschool_3_6: { islands: 3, nodes: 11 },
      primary_low_6_8: { islands: 5, nodes: 70 },
      primary_high_9_12: { islands: 0, nodes: 0 },
      teen_12_15: { islands: 0, nodes: 0 },
    };

    const seenNodeIds = new Set<string>();
    for (const [stageId, exp] of Object.entries(expected)) {
      await req(
        'POST',
        '/api/family/learners',
        { id: lid, name: '小探', role: 'child', age_stage: stageId },
        { Cookie: fCk },
      );
      const boot = await req('GET', '/api/edu/bootstrap', undefined, { Cookie: fCk });
      assert.equal(boot.status, 200, `bootstrap failed for ${stageId}`);
      const islands = ((boot.json?.world_map as Record<string, unknown>)?.islands as Array<Record<string, unknown>>) || [];
      assert.equal(islands.length, exp.islands, `${stageId} islands count mismatch`);

      const stageNodes: string[] = [];
      for (const isl of islands) {
        const nodes = (isl.nodes as Array<Record<string, unknown>>) || [];
        for (const nd of nodes) {
          const nid = String(nd.id);
          assert.equal(seenNodeIds.has(nid), false, `node ${nid} overlaps across stages (${stageId})`);
          seenNodeIds.add(nid);
          stageNodes.push(nid);
        }
      }
      assert.equal(stageNodes.length, exp.nodes, `${stageId} nodes count mismatch`);
    }
    assert.equal(seenNodeIds.size, 85);

    // Also verify platform CMS strict counts match
    const cms = await req('GET', '/api/platform/cms', undefined, { Cookie: pCk });
    assert.equal(cms.status, 200);
    const cmsIslands = cms.json?.islands as Array<Record<string, unknown>>;
    assert.equal(cmsIslands.length, 10);
    for (const [stageId, exp] of Object.entries(expected)) {
      const cnt = cmsIslands.filter((i) => Array.isArray(i.age_stages) && (i.age_stages as string[]).includes(stageId)).length;
      assert.equal(cnt, exp.islands, `CMS ${stageId} island count mismatch`);
    }
  });

  it('protects previous days and other stages even after spending the last eligible star', () => {
    const yesterday = '2026-01-01T23:59:59+08:00';
    const today = '2026-01-02T00:00:00+08:00';
    const attempts = [
      { module: 'math', item_key: 'prior', is_correct: true, created_at: yesterday },
      { module: 'custom', item_key: 'life_a', is_correct: true, created_at: today },
      { module: 'math', item_key: 'first', is_correct: false, created_at: today },
    ];
    const replay = () => buildLearnerProgression(attempts, [], [], 'primary_low_6_8', '2026-01-02');
    assert.equal(replay().last_star_delta, 0);
    assert.equal(replay().total_stars, 2);
    attempts.push(
      { module: 'math', item_key: 'second', is_correct: true, created_at: today },
      { module: 'math', item_key: 'third', is_correct: false, created_at: today },
      { module: 'math', item_key: 'fourth', is_correct: false, created_at: today },
    );
    const result = replay();
    assert.equal(result.last_star_delta, 0);
    assert.equal(result.today_deducted, 1);
    assert.equal(result.today_net_stars, 1);
    assert.equal(result.total_stars, 2);
    assert.equal(result.stage_breakdown.find(st => st.code === 'S2')?.stars, 1);
    assert.equal(result.stage_breakdown.find(st => st.code === 'S3')?.stars, 1);
  });

  it('freezes gains and losses at gross daily cap, only for that stage and day', () => {
    const day = '2026-01-02';
    const answer = (key: string, correct: boolean, module = 'custom', date = day) =>
      ({ module, item_key: key, is_correct: correct, created_at: date + 'T09:00:00+08:00' });
    const rows = Array.from({ length: 14 }, (_, i) => answer('life_' + i, true));
    rows.push(answer('life_wrong', false), answer('life_last', true));
    const replay = (date = day) => buildLearnerProgression(rows, [], [], 'preschool_3_6', date);
    assert.equal(replay().today_stage_earned, 15);
    assert.equal(replay().total_stars, 14);
    for (const correct of [false, true]) {
      rows.push(answer('life_extra', correct));
      const result = replay();
      assert.equal(result.last_star_reason, 'daily_cap');
      assert.equal(result.last_star_delta, 0);
      assert.equal(result.today_deducted, 1);
      assert.equal(result.total_stars, 14);
      assert.equal(result.total_attempts, rows.length);
    }
    rows.push(answer('other', true, 'math'));
    assert.equal(replay().total_stars, 15);
    rows.push(answer('other_wrong', false, 'math'));
    assert.equal(replay().total_stars, 14);
    const next = '2026-01-03';
    rows.push(answer('life_0', true, 'custom', next));
    assert.equal(replay(next).total_stars, 15);
    assert.equal(replay(next).today_stage_earned, 1);
    rows.push(answer('life_wrong', false, 'custom', next));
    assert.equal(replay(next).total_stars, 14);
  });

  it('computes anti-farming stars, wrong-answer penalties, smooth level thresholds, and realistic minutes', async () => {
    // 20-level smooth curve thresholds (Lv.1–Lv.20, max = 20)
    assert.equal(computeLevelFromStars(0).level, 1);
    assert.equal(computeLevelFromStars(0).title, '小芽芽');
    assert.equal(computeLevelFromStars(0).is_max_level, false);
    assert.equal(computeLevelFromStars(9).level, 1);
    assert.equal(computeLevelFromStars(9).stars_to_next, 1);
    assert.equal(computeLevelFromStars(10).level, 2);
    assert.equal(computeLevelFromStars(10).title, '亮晶晶');
    assert.equal(computeLevelFromStars(25).level, 3);
    assert.equal(computeLevelFromStars(25).title, '小探险家');
    assert.equal(computeLevelFromStars(45).level, 4);
    assert.equal(computeLevelFromStars(75).level, 5);
    assert.equal(computeLevelFromStars(115).level, 6);
    assert.equal(computeLevelFromStars(390).level, 10);
    assert.equal(computeLevelFromStars(390).title, '群岛之星');
    assert.equal(computeLevelFromStars(500).level, 11);
    assert.equal(computeLevelFromStars(500).title, '智慧领航员');
    assert.equal(computeLevelFromStars(2970).level, 20);
    assert.equal(computeLevelFromStars(2970).title, '银河筑梦师');
    assert.equal(computeLevelFromStars(2970).is_max_level, true);
    assert.equal(computeLevelFromStars(2970).stars_to_next, 0);
    assert.equal(computeLevelFromStars(3500).level, 20);
    assert.equal(computeLevelFromStars(3500).total_stars, 3500);
    assert.equal(computeLevelFromStars(3500).is_max_level, true);

    // estimateMinutes anti-inflation: 100 rapid rongbao clicks within 30 seconds <= 1.0 min
    const baseMs = Date.parse('2026-12-30T10:00:00+08:00');
    const rapidRows = Array.from({ length: 100 }, (_, i) => ({
      module: 'rongbao',
      response_ms: 8000,
      created_at: new Date(baseMs + i * 300).toISOString(),
    }));
    assert.ok(estimateMinutes(rapidRows) <= 1.0, `rapid clicks should not inflate minutes, got ${estimateMinutes(rapidRows)}`);

    const reg = await req('POST', '/api/family/auth/register', {
      name: '星星之家',
      email: 'stars@example.com',
      password: 'password123',
      child_name: '小星',
      age_stage: 'primary_low_6_8',
    });
    assert.equal(reg.status, 201);
    const ck = (reg.headers.get('set-cookie') || '').split(';')[0];

    const boot0 = await req('GET', '/api/edu/bootstrap', undefined, { Cookie: ck });
    assert.equal(boot0.status, 200);
    const lid = String((boot0.json?.learner as Record<string, unknown>).id);

    // Cross-day review: same item yesterday + today earns +1 yesterday AND +1 today
    const yesterdayIso = daysAgoIso(1);
    await ctx.db.run(
      `INSERT INTO attempts (learner_id, module, item_key, item_label, is_correct, independence, mistakes_count, is_challenge, response_ms, detail_json, created_at)
       VALUES (?, 'rongbao', 'cat', '小猫', 1, 'independent', 0, 0, 3000, '{}', ?)`,
      [lid, yesterdayIso],
    );
    const aTodaySame = await req('POST', '/api/edu/attempt', {
      learner_id: lid,
      module: 'rongbao',
      item_key: 'cat',
      item_label: '小猫',
      is_correct: true,
    }, { Cookie: ck });
    assert.equal(aTodaySame.status, 201);
    assert.equal((aTodaySame.json?.progression as Record<string, unknown>).total_stars, 2);
    assert.equal((aTodaySame.json?.progression as Record<string, unknown>).last_star_reason, 'earned');

    // Duplicate same S1 card today -> +0, duplicate_today
    const aDup = await req('POST', '/api/edu/attempt', {
      learner_id: lid,
      module: 'rongbao',
      item_key: 'cat',
      item_label: '小猫',
      is_correct: true,
    }, { Cookie: ck });
    assert.equal((aDup.json?.progression as Record<string, unknown>).total_stars, 2);
    assert.equal((aDup.json?.progression as Record<string, unknown>).last_star_delta, 0);
    assert.equal((aDup.json?.progression as Record<string, unknown>).last_star_reason, 'duplicate_today');

    // S1 daily cap (6 distinct S1 cards per day): add 9 more distinct cards -> capped at 6 today (+1 yesterday = 7 total)
    let lastS1: Record<string, unknown> | null = null;
    for (let i = 0; i < 9; i += 1) {
      const r = await req('POST', '/api/edu/attempt', {
        learner_id: lid,
        module: 'rongbao',
        item_key: `card_${i}`,
        item_label: `卡${i}`,
        is_correct: true,
      }, { Cookie: ck });
      lastS1 = r.json?.progression as Record<string, unknown>;
    }
    assert.equal(lastS1?.total_stars, 7);
    assert.equal(lastS1?.last_star_reason, 'daily_cap');

    // One S2 and two S3 stars. Only the two S3 stars can be spent on math.
    await req('POST', '/api/edu/attempt', {
      learner_id: lid, module: 'custom', item_key: 'life_a1', item_label: '生活认知', is_correct: true,
    }, { Cookie: ck });
    await req('POST', '/api/edu/attempt', {
      learner_id: lid, module: 'math', item_key: '8+5', item_label: '8+5', is_correct: true,
    }, { Cookie: ck });

    await req('POST', '/api/edu/attempt', {
      learner_id: lid, module: 'math', item_key: '6+3', item_label: '6+3', is_correct: true,
    }, { Cookie: ck });

    // Wrong answer penalty: 3 wrongs on same item deduct at most 2 stars
    const w1 = await req('POST', '/api/edu/attempt', {
      learner_id: lid, module: 'math', item_key: '7+6', item_label: '7+6', is_correct: false,
    }, { Cookie: ck });
    assert.equal((w1.json?.progression as Record<string, unknown>).total_stars, 9);
    assert.equal((w1.json?.progression as Record<string, unknown>).last_star_delta, -1);
    assert.equal((w1.json?.progression as Record<string, unknown>).last_star_reason, 'wrong_penalty');
    const w2 = await req('POST', '/api/edu/attempt', {
      learner_id: lid, module: 'math', item_key: '7+6', item_label: '7+6', is_correct: false,
    }, { Cookie: ck });
    assert.equal((w2.json?.progression as Record<string, unknown>).total_stars, 8);
    const w3 = await req('POST', '/api/edu/attempt', {
      learner_id: lid, module: 'math', item_key: '7+6', item_label: '7+6', is_correct: false,
    }, { Cookie: ck });
    assert.equal((w3.json?.progression as Record<string, unknown>).total_stars, 8);
    assert.equal((w3.json?.progression as Record<string, unknown>).last_star_reason, 'wrong_item_cap');

    // Answering right after 2 wrongs gives +1 (net -1 for guessing!)
    const wRight = await req('POST', '/api/edu/attempt', {
      learner_id: lid, module: 'math', item_key: '7+6', item_label: '7+6', is_correct: true,
    }, { Cookie: ck });
    assert.equal((wRight.json?.progression as Record<string, unknown>).total_stars, 9);

    // Stage switch to empty S5 preserves effective stars & stage breakdown
    await req('POST', '/api/family/learners', { id: lid, name: '小星', role: 'child', age_stage: 'teen_12_15' }, { Cookie: ck });
    const bootS5 = await req('GET', '/api/edu/bootstrap', undefined, { Cookie: ck });
    assert.equal(((bootS5.json?.world_map as Record<string, unknown>)?.islands as unknown[]).length, 0);
    const progS5 = bootS5.json?.progression as Record<string, unknown>;
    assert.equal(progS5.total_stars, 9);
    assert.equal(progS5.today_deducted, 2);

    // Reach Lv.2 (10 stars) with a new English item.
    const lv2Res = await req('POST', '/api/edu/attempt', {
      learner_id: lid, module: 'english', item_key: 'en_dog', item_label: 'dog', is_correct: true,
    }, { Cookie: ck });
    assert.equal((lv2Res.json?.progression as Record<string, unknown>).total_stars, 10);
    assert.equal((lv2Res.json?.progression as Record<string, unknown>).level, 2);
    assert.equal((lv2Res.json?.progression as Record<string, unknown>).title, '亮晶晶');

    // Game summary row should not alter stars
    const gmSum = await req('POST', '/api/edu/attempt', {
      learner_id: lid, module: 'game', item_key: 'gm_n1', item_label: '听音戳泡泡', is_correct: true,
    }, { Cookie: ck });
    assert.equal((gmSum.json?.progression as Record<string, unknown>).total_stars, 10);
    assert.equal((gmSum.json?.progression as Record<string, unknown>).last_star_reason, 'summary');

    // Family overview & analytics match bootstrap exactly + expose 20-level rules
    const ov = await req('GET', '/api/family/overview', undefined, { Cookie: ck });
    const lr = ov.json?.level_rules as Record<string, unknown>;
    assert.equal(lr?.max_level, 20);
    assert.equal((lr?.tiers as unknown[])?.length, 20);
    const ovLearner = (ov.json?.learners as Array<Record<string, unknown>>).find((l) => l.id === lid);
    assert.equal(ovLearner?.total_stars, 10);
    assert.equal(ovLearner?.level, 2);
    const an = await req('GET', `/api/family/learner-analytics?learner=${encodeURIComponent(lid)}&days=7`, undefined, { Cookie: ck });
    assert.equal((an.json?.progression as Record<string, unknown>).total_stars, 10);
    assert.equal((an.json?.progression as Record<string, unknown>).level, 2);
    const anSib = (an.json?.siblings_overview as Array<Record<string, unknown>>).find((s) => s.id === lid);
    assert.equal(anSib?.total_stars, 10);
    assert.equal(anSib?.level, 2);

    // Platform rows use the same effective stars, including caps, penalties and cross-day reviews.
    const setup = await req('POST', '/api/platform/auth/setup', { username: 'admin', password: 'adminPassword1' });
    const adminCookie = (setup.headers.get('set-cookie') || '').split(';')[0];
    const fid = String((reg.json?.family as Record<string, unknown>).id);
    const platformRows = async () => {
      const res = await req('GET', '/api/platform/families/learners?family_id=' + encodeURIComponent(fid), undefined, { Cookie: adminCookie });
      assert.equal(res.status, 200);
      return res.json?.learners as Array<Record<string, unknown>>;
    };
    await req('POST', '/api/family/guardian-mode', { enabled: true }, { Cookie: ck });
    const rows = await platformRows();
    const child = rows.find(l => l.id === lid);
    assert.equal(child?.level, ovLearner?.level);
    assert.equal(child?.total_stars, ovLearner?.total_stars);
    const guardian = rows.find(l => l.role === 'guardian');
    assert.equal(guardian?.level, null);
    assert.equal(guardian?.total_stars, null);

    // Reset clears stars to 0, and wrong click at 0 never goes negative
    const resetRes = await req('POST', '/api/edu/learner/reset', { learner_id: lid, include_notes: false }, { Cookie: ck });
    assert.equal((resetRes.json?.progression as Record<string, unknown>).total_stars, 0);
    assert.equal((resetRes.json?.progression as Record<string, unknown>).level, 1);
    const fresh = (await platformRows()).find(l => l.id === lid);
    assert.equal(fresh?.level, 1);
    assert.equal(fresh?.total_stars, 0);
    const wZero = await req('POST', '/api/edu/attempt', {
      learner_id: lid, module: 'math', item_key: '9+9', item_label: '9+9', is_correct: false,
    }, { Cookie: ck });
    assert.equal((wZero.json?.progression as Record<string, unknown>).total_stars, 0);
    assert.equal((wZero.json?.progression as Record<string, unknown>).last_star_reason, 'wrong_at_zero');
  });

  it('ships 309 hanzi (300 G1 + 9 featured) with closed-loop writing->game unlock and print sheet', async () => {
    assert.equal(ALL_HANZI_ITEMS.length, 309);
    assert.equal(ALL_GAME_HANZI.length, 309);
    assert.equal(GRADE1_GAME_HANZI.length, 309);
    const s1 = ALL_GAME_HANZI.filter((h) => h.term === 'g1s1');
    const s2 = ALL_GAME_HANZI.filter((h) => h.term === 'g1s2');
    const extra = ALL_GAME_HANZI.filter((h) => h.term === 'extra');
    assert.equal(s1.length, 100);
    assert.equal(s2.length, 200);
    assert.equal(extra.length, 9);

    const chars = new Set<string>();
    const clues = new Set<string>();
    const repoRoot = path.resolve(process.cwd());
    const manifestPath = path.join(repoRoot, 'backend/src/data/audio-manifest.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as { files: Record<string, string> };

    for (const item of ALL_GAME_HANZI) {
      assert.equal(chars.has(item.char), false, `duplicate char: ${item.char}`);
      chars.add(item.char);
      assert.equal(item.word.split(item.char).length - 1, 1, `word must contain char once: ${item.char} -> ${item.word}`);
      assert.equal(item.clue_word, item.word.replace(item.char, '□'));
      assert.equal(item.clue_word.includes(item.char), false);
      assert.equal(clues.has(item.clue_word), false, `duplicate clue_word: ${item.clue_word}`);
      clues.add(item.clue_word);
      assert.ok(manifest.files[item.read_audio_key], `missing manifest key: ${item.read_audio_key}`);
      const mp3Path = path.join(repoRoot, 'frontend/assets/audio', `${item.read_audio_key}.mp3`);
      assert.ok(fs.existsSync(mp3Path), `missing mp3: ${mp3Path}`);
      assert.ok(fs.statSync(mp3Path).size > 1500, `mp3 too small: ${mp3Path}`);
      const strokePath = path.join(repoRoot, 'frontend/assets/vendor/hanzi-data', `${item.char}.json`);
      assert.ok(fs.existsSync(strokePath), `missing stroke json: ${strokePath}`);
      const strokeJson = JSON.parse(fs.readFileSync(strokePath, 'utf-8')) as { strokes?: unknown[]; medians?: unknown[] };
      assert.ok(Array.isArray(strokeJson.strokes) && strokeJson.strokes.length > 0, `empty strokes: ${item.char}`);
      assert.ok(Array.isArray(strokeJson.medians) && strokeJson.medians.length > 0, `empty medians: ${item.char}`);
    }

    const reg = await req('POST', '/api/family/auth/register', {
      name: '汉字体检家庭',
      email: 'hanzi309@example.test',
      password: 'password123',
      child_name: '小豆子',
      age_stage: 'primary_low_6_8',
    });
    assert.equal(reg.status, 201);
    const ck = (reg.headers.get('set-cookie') || '').split(';')[0];

    const b1 = await req('GET', '/api/edu/bootstrap', undefined, { Cookie: ck });
    assert.equal(b1.status, 200);
    const lid = String((b1.json?.learner as Record<string, unknown>).id);
    const mods = b1.json?.modules as Record<string, unknown>;
    assert.equal((mods?.hanzi as unknown[])?.length, 309);
    assert.equal((mods?.game_hanzi as unknown[])?.length, 309);
    assert.deepEqual(b1.json?.learned_hanzi_chars, []);

    type NodeRow = { id: string; preview?: string; unlocked?: boolean; lock_reason?: string; mastered_count?: number };
    type IslRow = { id: string; sections?: Array<{ id: string }>; nodes: NodeRow[] };
    const wm1 = b1.json?.world_map as { islands: IslRow[] };
    assert.equal(wm1.islands.length, 5);
    assert.equal(wm1.islands.reduce((acc, isl) => acc + isl.nodes.length, 0), 70);
    const cn1 = wm1.islands.find((i) => i.id === 'chinese');
    assert.deepEqual((cn1?.sections || []).map((s) => s.id), ['pinyin', 'hanzi', 'hanzi_g1s1', 'hanzi_g1s2']);
    const gm4Locked = wm1.islands.find((i) => i.id === 'games')?.nodes.find((n) => n.id === 'gm_n4');
    assert.equal(gm4Locked?.preview, '已学汉字翻翻乐');
    assert.equal(gm4Locked?.unlocked, false);
    assert.equal(gm4Locked?.lock_reason, '先在语文岛写字学会至少 4 个字即可解锁');

    // Learn 4 chars in g1s1 unit 1 (not hz_n1!) -> unlocks gm_n4 dynamically
    for (const ch of ['一', '二', '三', '上']) {
      const wr = await req('POST', '/api/edu/attempt', {
        learner_id: lid,
        module: 'hanzi',
        item_key: ch,
        item_label: ch,
        is_correct: true,
        independence: 'independent',
        mistakes_count: 0,
        response_ms: 1800,
      }, { Cookie: ck });
      assert.equal(wr.status, 201);
    }

    // Also learn 火 (overlaps hz_n1 and hz_s1_u1)
    await req('POST', '/api/edu/attempt', {
      learner_id: lid,
      module: 'hanzi',
      item_key: '火',
      item_label: '火',
      is_correct: true,
      independence: 'independent',
      mistakes_count: 0,
      response_ms: 1800,
    }, { Cookie: ck });

    // Report an attempt for gm_n4:雪 and confirm bootstrap returns aggregated stats & shared mastery
    const att = await req('POST', '/api/edu/attempt', {
      learner_id: lid,
      module: 'game',
      item_key: 'gm_n4:雪',
      item_label: '汉字翻翻乐·雪',
      is_correct: true,
      independence: 'independent',
      mistakes_count: 0,
      response_ms: 2100,
    }, { Cookie: ck });
    assert.equal(att.status, 201);

    const b2 = await req('GET', `/api/edu/bootstrap?learner=${encodeURIComponent(lid)}`, undefined, { Cookie: ck });
    const learned = (b2.json?.learned_hanzi_chars as string[]) || [];
    for (const ch of ['一', '二', '三', '上', '火']) {
      assert.ok(learned.includes(ch), `missing learned char: ${ch}`);
    }
    const wm2 = b2.json?.world_map as { islands: IslRow[] };
    const gm4Unlocked = wm2.islands.find((i) => i.id === 'games')?.nodes.find((n) => n.id === 'gm_n4');
    assert.equal(gm4Unlocked?.unlocked, true);
    const cn2 = wm2.islands.find((i) => i.id === 'chinese');
    assert.equal(cn2?.nodes.find((n) => n.id === 'hz_n1')?.mastered_count, 1);
    assert.equal(cn2?.nodes.find((n) => n.id === 'hz_s1_u1')?.mastered_count, 5);

    const stats = b2.json?.game_hanzi_stats as Record<string, { attempts: number; ok: number; ind_ok: number; mistakes: number }>;
    assert.deepEqual(stats?.['雪'], { attempts: 1, ok: 1, ind_ok: 1, mistakes: 0 });

    // Verify print sheet supports newly added Grade 1 characters
    const psRes = await req('GET', `/api/edu/print-sheet?learner=${encodeURIComponent(lid)}&chars=${encodeURIComponent('雪,坐')}`, undefined, { Cookie: ck });
    assert.equal(psRes.status, 200);
    assert.ok(psRes.text.includes('雪'));
    assert.ok(psRes.text.includes('坐'));
  });
});
