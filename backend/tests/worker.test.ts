import assert from 'node:assert/strict';
import { it } from 'node:test';
import worker, { type Env } from '../src/worker';

const base = 'https://example.test';
function edge(mode: Env['MANMAN_API_MODE'], forward: (request: Request) => Promise<Response>): Env {
  return {
    DB: {} as D1Database,
    ASSETS: { fetch: async () => new Response('edge asset') } as unknown as Fetcher,
    API: { fetch: forward } as unknown as Fetcher,
    MANMAN_API_MODE: mode,
  };
}

it('keeps assets on the edge and only forwards bootstrap during the read trial', async () => {
  const paths: string[] = [];
  const env = edge('bootstrap', async r => {
    paths.push(r.url);
    return new Response('backend');
  });
  const read = base + '/api/edu/bootstrap?learner=mock';
  assert.equal(await (await worker.fetch(new Request(read), env)).text(), 'backend');
  assert.equal((await worker.fetch(new Request(base + '/api/edu/attempt', {method: 'POST'}), env)).status, 401);
  env.MANMAN_API_MODE = 'all';
  assert.equal(await (await worker.fetch(new Request(base + '/audio/test.mp3'), env)).text(), 'edge asset');
  env.MANMAN_API_MODE = 'off';
  assert.equal((await worker.fetch(new Request(read), env)).status, 401);
  assert.deepEqual(paths, [read]);
});

it('passes request, session, body and response through unchanged and does not replay a write', async () => {
  let calls = 0;
  const req = new Request(base + '/api/edu/attempt', {
    method: 'POST', headers: { Origin: base, Cookie: 'mock=1' }, body: '{"answer":1}',
  });
  const env = edge('all', async r => {
    calls++;
    assert.equal(r, req);
    assert.equal(await r.text(), '{"answer":1}');
    return new Response('unavailable', {status: 503, headers: {'Set-Cookie':'mock=2'}});
  });
  const result = await worker.fetch(req, env);
  assert.equal(result.status, 503);
  assert.equal(result.headers.get('Set-Cookie'), 'mock=2');
  assert.equal(calls, 1);
});

it('the private worker rejects page requests and enforces origin checks', async () => {
  const env = {DB: {} as D1Database};
  assert.equal((await worker.fetch(new Request(base + '/play'), env)).status, 404);
  const req = new Request(base + '/api/edu/attempt', {method:'POST',headers:{Origin:'https://other.test'}});
  assert.equal((await worker.fetch(req, env)).status, 403);
});
