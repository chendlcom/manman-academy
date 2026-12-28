import type { DbAdapter, RunResult } from './types';

function bindArgs(params: unknown[] = []): unknown[] {
  return params.map((v) => (v === undefined ? null : v));
}

export function createD1Adapter(db: D1Database): DbAdapter {
  return {
    driver: 'd1',
    async first<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T | null> {
      const stmt = params.length > 0 ? db.prepare(sql).bind(...bindArgs(params)) : db.prepare(sql);
      const row = await stmt.first<T>();
      return row ?? null;
    },
    async all<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
      const stmt = params.length > 0 ? db.prepare(sql).bind(...bindArgs(params)) : db.prepare(sql);
      const res = await stmt.all<T>();
      return (res.results ?? []) as T[];
    },
    async run(sql: string, params: unknown[] = []): Promise<RunResult> {
      const stmt = params.length > 0 ? db.prepare(sql).bind(...bindArgs(params)) : db.prepare(sql);
      const res = await stmt.run();
      return {
        changes: Number(res.meta?.changes ?? 0),
        lastRowId: res.meta?.last_row_id !== undefined ? Number(res.meta.last_row_id) : null,
      };
    },
    async exec(sql: string): Promise<void> {
      await db.exec(sql);
    },
  };
}
