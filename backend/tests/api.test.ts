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

    const boot = await req('GET', '/api/edu/bootstrap');
    assert.equal(boot.status, 401);

    // Real assets & traversal protection
    for (const p of ['/landing/landing.js', '/app.js', '/art/mascot-truck.svg', '/audio/manifest.json', '/vendor/hanzi-writer.min.js']) {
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
});
