import type { UptimeDay } from "./status.js";

type Samples = Record<string, { ok: number; total: number }>;

// Traffic counters and current reachability are not historical observations.
export function buildUptimeStrip(samples: Samples, now = new Date()): UptimeDay[] {
  return Array.from({ length: 30 }, (_, i) => {
    const day = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + i - 29);
    const date = new Date(day).toISOString().slice(0, 10);
    const sample = samples[date];
    if (!sample || sample.total <= 0) return { date, ok: 0, total: 0, pct: null };
    const { ok, total } = sample;
    return { date, ok, total, pct: Number(((ok / total) * 100).toFixed(2)) };
  });
}

export function observedHealth(days: UptimeDay[]): string {
  let ok = 0;
  let total = 0;
  for (const day of days) {
    ok += day.ok;
    total += day.total;
  }
  return total > 0 ? `${((ok / total) * 100).toFixed(2)}%` : "No data";
}
