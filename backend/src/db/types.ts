export interface RunResult {
  changes: number;
  lastRowId: number | null;
}

/**
 * Minimal async database adapter shared across Cloudflare D1 and Node 22 `node:sqlite`.
 */
export interface DbAdapter {
  readonly driver: 'd1' | 'node-sqlite';
  first<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T | null>;
  all<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
  run(sql: string, params?: unknown[]): Promise<RunResult>;
  exec(sql: string): Promise<void>;
}
