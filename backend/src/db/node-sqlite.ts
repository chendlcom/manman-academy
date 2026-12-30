import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import type { DbAdapter, RunResult } from './types';

function normalizeParams(params: unknown[] = []): SQLInputValue[] {
  return params.map((v) => {
    if (v === undefined || v === null) return null;
    if (typeof v === 'boolean') return v ? 1 : 0;
    if (typeof v === 'number' || typeof v === 'string' || typeof v === 'bigint') return v;
    if (v instanceof Uint8Array) return v;
    return String(v);
  });
}

export interface NodeSqliteHandle {
  db: DbAdapter;
  raw: DatabaseSync;
  close(): void;
}

/**
 * Open a local SQLite database using Node 22 built-in `node:sqlite`.
 * If the database is empty (no `families` table yet), automatically runs
 * `backend/migrations/0001_init_schema.sql` and `0002_seed_curriculum.sql`.
 */
export function openNodeSqlite(dbPath: string, migrationsDir?: string): NodeSqliteHandle {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(path.resolve(dbPath)), { recursive: true });
  }
  const raw = new DatabaseSync(dbPath);
  raw.exec('PRAGMA journal_mode=WAL;');
  raw.exec('PRAGMA foreign_keys=ON;');
  raw.exec('PRAGMA busy_timeout=10000;');

  const hasFamilies = raw
    .prepare("SELECT 1 AS ok FROM sqlite_master WHERE type='table' AND name='families'")
    .get();
  if (!hasFamilies && migrationsDir) {
    const initSql = path.join(migrationsDir, '0001_init_schema.sql');
    const seedSql = path.join(migrationsDir, '0002_seed_curriculum.sql');
    if (fs.existsSync(initSql)) {
      raw.exec(fs.readFileSync(initSql, 'utf-8'));
    }
    if (fs.existsSync(seedSql)) {
      raw.exec(fs.readFileSync(seedSql, 'utf-8'));
    }
  }

  // Apply any incremental migrations (0003_*.sql and newer) idempotently via schema_meta
  if (migrationsDir && fs.existsSync(migrationsDir)) {
    const hasSchemaMeta = raw
      .prepare("SELECT 1 AS ok FROM sqlite_master WHERE type='table' AND name='schema_meta'")
      .get();
    if (hasSchemaMeta) {
      const files = fs
        .readdirSync(migrationsDir)
        .filter((f) => /^\d{4}_.+\.sql$/.test(f) && Number(f.slice(0, 4)) > 2)
        .sort();
      for (const file of files) {
        const metaKey = `migration:${file}`;
        const applied = raw.prepare('SELECT 1 AS ok FROM schema_meta WHERE key = ?').get(metaKey);
        if (!applied) {
          raw.exec(fs.readFileSync(path.join(migrationsDir, file), 'utf-8'));
          raw
            .prepare('INSERT OR REPLACE INTO schema_meta (key, value) VALUES (?, ?)')
            .run(metaKey, new Date().toISOString());
        }
      }
    }
  }

  const db: DbAdapter = {
    driver: 'node-sqlite',
    async first<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T | null> {
      const row = raw.prepare(sql).get(...normalizeParams(params));
      return row ? ({ ...(row as Record<string, unknown>) } as T) : null;
    },
    async all<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
      const rows = raw.prepare(sql).all(...normalizeParams(params));
      return rows.map((r) => ({ ...(r as Record<string, unknown>) }) as T);
    },
    async run(sql: string, params: unknown[] = []): Promise<RunResult> {
      const res = raw.prepare(sql).run(...normalizeParams(params));
      return {
        changes: Number(res.changes ?? 0),
        lastRowId: res.lastInsertRowid !== undefined ? Number(res.lastInsertRowid) : null,
      };
    },
    async exec(sql: string): Promise<void> {
      raw.exec(sql);
    },
  };

  return {
    db,
    raw,
    close() {
      raw.close();
    },
  };
}
