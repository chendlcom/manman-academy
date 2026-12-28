import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from '@hono/node-server';
import { createApp } from './app';
import { openNodeSqlite } from './db/node-sqlite';
import { ensureEnvAdmin } from './services/auth';
import type { LanUrls } from './services/learning';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..', '..');
const FRONTEND_DIR = path.join(REPO_ROOT, 'frontend');
const MIGRATIONS_DIR = path.join(REPO_ROOT, 'backend', 'migrations');

const MIME_MAP: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

function detectLanIp(): string {
  const ifaces = os.networkInterfaces();
  for (const list of Object.values(ifaces)) {
    for (const info of list || []) {
      if (info.family === 'IPv4' && !info.internal) {
        return info.address;
      }
    }
  }
  return '';
}

function getNodeLanUrls(port: number): LanUrls {
  const host = os.hostname().split('.')[0];
  const localHost = host ? `${host}.local` : '';
  const ip = detectLanIp();
  const localUrl = localHost ? `http://${localHost}:${port}/` : '';
  const ipUrl = ip ? `http://${ip}:${port}/` : '';
  const primaryUrl = ipUrl || `http://127.0.0.1:${port}/`;
  return {
    port,
    local_hostname: localHost,
    ip,
    local_url: localUrl,
    ip_url: ipUrl,
    primary_url: primaryUrl,
    print_url: `${primaryUrl.replace(/\/+$/, '')}/api/edu/print-sheet`,
  };
}

function parseArgs(argv: string[]) {
  const opts = {
    host: process.env.MANMAN_HOST || '0.0.0.0',
    port: Number(process.env.MANMAN_PORT || '8788'),
    dbPath: process.env.MANMAN_DB_PATH || path.join(process.env.MANMAN_DATA_DIR || path.join(REPO_ROOT, 'data'), 'manman_academy.db'),
    allowUnclaimedDefault: ['1', 'true', 'yes'].includes(
      String(process.env.MANMAN_ALLOW_UNCLAIMED_DEFAULT || '').trim().toLowerCase(),
    ),
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--host' && argv[i + 1]) opts.host = argv[++i];
    else if (a === '--port' && argv[i + 1]) opts.port = Number(argv[++i]);
    else if (a === '--db' && argv[i + 1]) opts.dbPath = argv[++i];
    else if (a === '--allow-unclaimed-default') opts.allowUnclaimedDefault = true;
  }
  return opts;
}

export function createNodeServerApp(opts: {
  dbPath: string;
  frontendDir?: string;
  migrationsDir?: string;
  port?: number;
  allowUnclaimedDefault?: boolean;
}) {
  const frontendRoot = path.resolve(opts.frontendDir || FRONTEND_DIR);
  const migDir = path.resolve(opts.migrationsDir || MIGRATIONS_DIR);
  const handle = openNodeSqlite(opts.dbPath, migDir);
  const port = opts.port ?? 8788;

  const app = createApp({
    runtimeName: 'node',
    allowUnclaimedDefault: Boolean(opts.allowUnclaimedDefault),
    db: handle.db,
    assets: {
      async fetchAsset(mappedRelPath: string) {
        const candidate = path.resolve(frontendRoot, mappedRelPath);
        if (!candidate.startsWith(frontendRoot + path.sep) && candidate !== frontendRoot) {
          return new Response('Forbidden', { status: 403 });
        }
        let target = candidate;
        if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
          target = path.join(target, 'index.html');
        }
        if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
          return new Response('Not found', { status: 404 });
        }
        const ext = path.extname(target).toLowerCase();
        const body = fs.readFileSync(target);
        return new Response(body, {
          status: 200,
          headers: {
            'Content-Type': MIME_MAP[ext] || 'application/octet-stream',
            'Content-Length': String(body.byteLength),
          },
        });
      },
    },
    getLanUrls() {
      return getNodeLanUrls(port);
    },
    envAdminUser: process.env.MANMAN_ADMIN_USER || process.env.FAMILY_EDU_ADMIN_USER,
    envAdminPass: process.env.MANMAN_ADMIN_PASS || process.env.FAMILY_EDU_ADMIN_PASS,
  });

  return { app, db: handle.db, close: handle.close };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const { app, db, close } = createNodeServerApp({
    dbPath: opts.dbPath,
    port: opts.port,
    allowUnclaimedDefault: opts.allowUnclaimedDefault,
  });
  const envUser = process.env.MANMAN_ADMIN_USER || process.env.FAMILY_EDU_ADMIN_USER;
  const envPass = process.env.MANMAN_ADMIN_PASS || process.env.FAMILY_EDU_ADMIN_PASS;
  if (envUser && envPass) await ensureEnvAdmin(db, envUser, envPass);

  const urls = getNodeLanUrls(opts.port);
  const modeTag = opts.allowUnclaimedDefault ? 'local-unclaimed-allowed' : 'public-auth-required';
  const server = serve({
    fetch: app.fetch,
    hostname: opts.host,
    port: opts.port,
  }, () => {
    console.log(`[manman_academy] Node TS server listening on ${opts.host}:${opts.port} (${modeTag}) | LAN: ${urls.local_url} | IP: ${urls.ip_url}`);
  });

  const shutdown = () => {
    server.close();
    close();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

const isEntry = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isEntry) {
  main().catch((err) => {
    console.error('[manman_academy] startup failed:', err);
    process.exit(1);
  });
}
