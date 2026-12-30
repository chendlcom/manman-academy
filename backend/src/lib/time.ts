const SHANGHAI_OFFSET_MS = 8 * 3600 * 1000;

function shanghaiParts(date: Date = new Date()) {
  const shifted = new Date(date.getTime() + SHANGHAI_OFFSET_MS);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  const hh = String(shifted.getUTCHours()).padStart(2, '0');
  const mm = String(shifted.getUTCMinutes()).padStart(2, '0');
  const ss = String(shifted.getUTCSeconds()).padStart(2, '0');
  return { y, m, d, hh, mm, ss };
}

export function nowIso(date: Date = new Date()): string {
  const { y, m, d, hh, mm, ss } = shanghaiParts(date);
  return `${y}-${m}-${d}T${hh}:${mm}:${ss}+08:00`;
}

export function todayStr(date: Date = new Date()): string {
  const { y, m, d } = shanghaiParts(date);
  return `${y}-${m}-${d}`;
}

export function daysAgoIso(days: number): string {
  const d = new Date(Date.now() - Math.max(0, days) * 86400 * 1000);
  return nowIso(d);
}

export function recentDateStrs(days: number, endOffsetDays = 0): string[] {
  const count = Math.max(1, Math.min(180, Math.floor(days || 1)));
  const offset = Math.max(0, Math.floor(endOffsetDays || 0));
  const nowMs = Date.now();
  const out: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(nowMs - (offset + i) * 86400 * 1000);
    out.push(todayStr(d));
  }
  return out;
}

const WEEKDAY_ZH = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'] as const;

export function weekdayLabel(dateStr: string): string {
  const m = String(dateStr || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return '';
  const dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return WEEKDAY_ZH[dt.getUTCDay()] || '';
}

export function expiresInSecIso(ttlSec: number): string {
  return nowIso(new Date(Date.now() + ttlSec * 1000));
}

export function parseBirthYm(raw: string): { year: number; month: number } | null {
  const s = String(raw || '').trim();
  const m = s.match(/^(20\d{2})\D+(\d{1,2})/);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  if (month < 1 || month > 12) return null;
  return { year, month };
}

export function monthsOldFromBirthYm(raw: string): number | null {
  const parsed = parseBirthYm(raw);
  if (!parsed) return null;
  const now = shanghaiParts();
  return (now.y - parsed.year) * 12 + (Number(now.m) - parsed.month);
}
