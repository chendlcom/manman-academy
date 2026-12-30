import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { verifyPassword } from '../src/lib/crypto';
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
    assert.equal(h.json?.audio_count, 311);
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
    for (const p of ['/landing/landing.js', '/app.js', '/art/mascot-truck.svg', '/art/icon-192.png', '/art/icon-512.png', '/manifest.json', '/audio/manifest.json', '/vendor/hanzi-writer.min.js']) {
      const r = await req('GET', p);
      assert.equal(r.status, 200, `asset failed: ${p}`);
    }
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

  it('exposes unmasked contact info and expandable child stats to platform admin only', async () => {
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
  });
});
