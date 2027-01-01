import {
  Badge,
  createClipboard,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Progress,
  Tabs,
  TabsList,
  TabsTrigger,
} from "@atlify/ui";
import Check from "lucide-solid/icons/check";
import Copy from "lucide-solid/icons/copy";
import Pause from "lucide-solid/icons/pause";
import Play from "lucide-solid/icons/play";
import RefreshCw from "lucide-solid/icons/refresh-cw";
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  onMount,
} from "solid-js";
import {
  formatBps,
  formatBytes,
  formatUptime,
  type FleetSnapshot,
  type NodeSnapshot,
  type SeriesPoint,
} from "../lib/status-types";
import { observedHealth } from "../../shared/health";
import { LatencyProbe } from "./LatencyProbe";
import { RelayTopology } from "./RelayTopology";

type MetricTab = "throughput" | "clients" | "health" | "resources";
type Timeframe = "1h" | "24h";

interface MergedPoint {
  ts: number;
  time: string;
  active_clients: number;
  tx_kbps: number;
  rx_kbps: number;
  relayed_kbps: number;
  cpu_pct: number;
  mem_pct: number;
  packets_sent_ps: number;
  packets_dropped_ps: number;
  accepts_pm: number;
}

interface DailyBarRow {
  date: string;
  us_mb: number;
  eu_mb: number;
}

function StatusIndicator(props: {
  status: NodeSnapshot["status"] | FleetSnapshot["overall_status"];
  label?: string;
}) {
  const dot = () =>
    props.status === "operational"
      ? "bg-emerald-500"
      : props.status === "degraded" || props.status === "quota_paused"
        ? "bg-amber-500"
        : "bg-rose-500";

  const text = () =>
    props.label ??
    (props.status === "operational"
      ? "Operational"
      : props.status === "quota_paused"
        ? "Quota paused"
        : props.status === "degraded"
          ? "Degraded"
          : "Unreachable");

  return (
    <span class="inline-flex items-center gap-2 text-xs font-medium text-[var(--fg-primary)]">
      <span class="relative flex h-2 w-2 shrink-0">
        <Show when={props.status === "operational"}>
          <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
        </Show>
        <span class={`relative inline-flex h-2 w-2 rounded-full ${dot()}`} />
      </span>
      {text()}
    </span>
  );
}

function findNearestPoint(
  series: SeriesPoint[],
  targetTs: number,
  maxGapMs: number,
): SeriesPoint | null {
  if (series.length === 0) return null;
  let lo = 0;
  let hi = series.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (series[mid].ts < targetTs) lo = mid + 1;
    else hi = mid;
  }
  let best = series[lo];
  let bestDiff = Math.abs(best.ts - targetTs);
  if (lo > 0) {
    const prev = series[lo - 1];
    const prevDiff = Math.abs(prev.ts - targetTs);
    if (prevDiff < bestDiff) {
      best = prev;
      bestDiff = prevDiff;
    }
  }
  return bestDiff <= maxGapMs ? best : null;
}

function buildMergedSeries(
  nodes: NodeSnapshot[],
  regionFilter: string,
  timeframe: Timeframe,
): MergedPoint[] {
  const filtered =
    regionFilter === "all"
      ? nodes
      : nodes.filter((n) => n.region === regionFilter);

  const stepMs = timeframe === "24h" ? 300_000 : 15_000;
  const maxGapMs = timeframe === "24h" ? 480_000 : 25_000;

  const perNode = filtered.map((node) => {
    const src =
      timeframe === "24h" && node.series_24h && node.series_24h.length > 0
        ? node.series_24h
        : node.series;
    return [...src].sort((a, b) => a.ts - b.ts);
  });

  const bucketSet = new Set<number>();
  for (const s of perNode) {
    for (const pt of s) {
      bucketSet.add(Math.round(pt.ts / stepMs) * stepMs);
    }
  }

  return Array.from(bucketSet)
    .sort((a, b) => a - b)
    .map((ts) => {
      let active_clients = 0;
      let tx_bps = 0;
      let rx_bps = 0;
      let relayed_bps = 0;
      let cpu_sum = 0;
      let mem_sum = 0;
      let packets_sent_ps = 0;
      let packets_dropped_ps = 0;
      let accepts_pm = 0;
      let count = 0;

      for (const s of perNode) {
        const pt = findNearestPoint(s, ts, maxGapMs);
        if (!pt) continue;
        active_clients += pt.active_clients;
        tx_bps += pt.tx_bps;
        rx_bps += pt.rx_bps;
        relayed_bps += pt.relayed_bps;
        cpu_sum += pt.cpu_pct;
        mem_sum += pt.mem_pct;
        packets_sent_ps += pt.packets_sent_ps ?? 0;
        packets_dropped_ps += pt.packets_dropped_ps ?? 0;
        accepts_pm += pt.accepts_pm ?? 0;
        count += 1;
      }

      return {
        ts,
        time: new Date(ts).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        active_clients,
        tx_kbps: Number((tx_bps / 1000).toFixed(2)),
        rx_kbps: Number((rx_bps / 1000).toFixed(2)),
        relayed_kbps: Number((relayed_bps / 1000).toFixed(2)),
        cpu_pct: Number((cpu_sum / Math.max(count, 1)).toFixed(1)),
        mem_pct: Number((mem_sum / Math.max(count, 1)).toFixed(1)),
        packets_sent_ps: Number(packets_sent_ps.toFixed(2)),
        packets_dropped_ps: Number(packets_dropped_ps.toFixed(2)),
        accepts_pm: Number(accepts_pm.toFixed(2)),
      };
    });
}

function buildDailyHistory(nodes: NodeSnapshot[]): DailyBarRow[] {
  const byDate = new Map<string, DailyBarRow>();
  for (const node of nodes) {
    const sorted = [...node.daily_history].sort((a, b) =>
      a.date.localeCompare(b.date),
    );
    let prevMonth = "";
    let prevBytes = 0;
    for (const row of sorted) {
      const month = row.date.slice(0, 7);
      const deltaBytes =
        month === prevMonth && row.month_tx_bytes >= prevBytes
          ? row.month_tx_bytes - prevBytes
          : row.month_tx_bytes;
      prevMonth = month;
      prevBytes = row.month_tx_bytes;

      const entry = byDate.get(row.date) ?? {
        date: row.date,
        us_mb: 0,
        eu_mb: 0,
      };
      const mb = Number((deltaBytes / 1_000_000).toFixed(2));
      if (node.region.startsWith("us")) entry.us_mb = mb;
      else entry.eu_mb = mb;
      byDate.set(row.date, entry);
    }
  }
  return Array.from(byDate.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-14);
}

function niceCeil(value: number, minCeil: number): number {
  const v = Math.max(value, minCeil);
  const exp = Math.floor(Math.log10(v));
  const base = 10 ** exp;
  const frac = v / base;
  const nice = frac <= 1 ? 1 : frac <= 2 ? 2 : frac <= 5 ? 5 : 10;
  return nice * base;
}

interface ChartSeriesDef {
  key: keyof MergedPoint;
  label: string;
  color: string;
  unit: string;
  gradId: string;
}

const CHART_DEFS: Record<MetricTab, ChartSeriesDef[]> = {
  throughput: [
    { key: "tx_kbps", label: "Outbound", color: "#10b981", unit: " KB/s", gradId: "gTx" },
    { key: "rx_kbps", label: "Inbound", color: "#38bdf8", unit: " KB/s", gradId: "gRx" },
    { key: "relayed_kbps", label: "Relayed", color: "#a1a1aa", unit: " KB/s", gradId: "gRel" },
  ],
  clients: [
    { key: "active_clients", label: "Active endpoints", color: "#10b981", unit: " peers", gradId: "gCli" },
  ],
  health: [
    { key: "packets_sent_ps", label: "Packets/s", color: "#10b981", unit: "/s", gradId: "gPktS" },
    { key: "packets_dropped_ps", label: "Dropped/s", color: "#f43f5e", unit: "/s", gradId: "gPktD" },
    { key: "accepts_pm", label: "Connects/min", color: "#38bdf8", unit: "/m", gradId: "gAcc" },
  ],
  resources: [
    { key: "cpu_pct", label: "CPU %", color: "#f59e0b", unit: "%", gradId: "gCpu" },
    { key: "mem_pct", label: "Memory %", color: "#38bdf8", unit: "%", gradId: "gMem" },
  ],
};

function SvgAreaTelemetry(props: {
  points: MergedPoint[];
  tab: MetricTab;
  yMax: number;
}) {
  const [hoverIdx, setHoverIdx] = createSignal<number | null>(null);
  const defs = () => CHART_DEFS[props.tab];
  const isStep = () => props.tab === "clients";

  const W = 860;
  const H = 250;
  const padL = 56;
  const padR = 14;
  const padT = 14;
  const padB = 28;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;

  const toX = (i: number) =>
    props.points.length <= 1
      ? padL
      : padL + (i / (props.points.length - 1)) * innerW;
  const toY = (v: number) =>
    padT + innerH - (Math.min(Math.max(v, 0), props.yMax) / Math.max(props.yMax, 1)) * innerH;

  const buildPath = (key: keyof MergedPoint) => {
    const pts = props.points;
    if (pts.length === 0) return "";
    if (isStep()) {
      let d = `M${toX(0).toFixed(1)},${toY(Number(pts[0][key] ?? 0)).toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        const prevY = toY(Number(pts[i - 1][key] ?? 0)).toFixed(1);
        const curX = toX(i).toFixed(1);
        const curY = toY(Number(pts[i][key] ?? 0)).toFixed(1);
        d += ` L${curX},${prevY} L${curX},${curY}`;
      }
      return d;
    }
    return pts
      .map(
        (pt, i) =>
          `${i === 0 ? "M" : "L"}${toX(i).toFixed(1)},${toY(Number(pt[key] ?? 0)).toFixed(1)}`,
      )
      .join(" ");
  };

  const buildArea = (key: keyof MergedPoint) => {
    if (props.points.length === 0) return "";
    const top = buildPath(key);
    const lastX = toX(props.points.length - 1).toFixed(1);
    const baseY = (padT + innerH).toFixed(1);
    return `${top} L${lastX},${baseY} L${padL},${baseY} Z`;
  };

  const yAxisFmt = (v: number) => {
    if (props.tab === "throughput") return `${v} KB/s`;
    if (props.tab === "clients") return `${Math.round(v)} peers`;
    if (props.tab === "health") return `${v}/s`;
    return `${Math.round(v)}%`;
  };

  const ticksY = createMemo(() => [0, props.yMax * 0.5, props.yMax]);

  const labelIndices = createMemo(() => {
    const n = props.points.length;
    if (n === 0) return [];
    if (n <= 5) return props.points.map((_, i) => i);
    return [0, Math.floor(n * 0.25), Math.floor(n * 0.5), Math.floor(n * 0.75), n - 1];
  });

  const activePoint = () => {
    const idx = hoverIdx();
    if (idx === null || idx < 0 || idx >= props.points.length) return null;
    return props.points[idx];
  };

  return (
    <div class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div class="flex flex-wrap items-center gap-4">
          <For each={defs()}>
            {(d) => (
              <span class="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--fg-secondary)]">
                <span class="h-2 w-2 rounded-full" style={{ background: d.color }} />
                <span>{d.label}</span>
                <Show when={activePoint()}>
                  {(pt) => (
                    <span class="font-semibold text-[var(--fg-primary)] tabular-nums">
                      {Number(pt()[d.key] ?? 0).toFixed(props.tab === "clients" ? 0 : 1)}
                      {d.unit}
                    </span>
                  )}
                </Show>
              </span>
            )}
          </For>
        </div>
        <Show when={activePoint()}>
          {(pt) => (
            <span class="font-mono text-[11px] text-[var(--fg-muted)] tabular-nums">
              {pt().time}
            </span>
          )}
        </Show>
      </div>

      <Show
        when={props.points.length > 0}
        fallback={
          <div class="flex h-[250px] items-center justify-center rounded border border-dashed border-[var(--border-hairline)] font-mono text-xs text-[var(--fg-muted)]">
            Waiting for telemetry samples...
          </div>
        }
      >
        <svg
          viewBox={`0 0 ${W} ${H}`}
          class="h-[250px] w-full select-none"
          onMouseLeave={() => setHoverIdx(null)}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = ((e.clientX - rect.left) / rect.width) * W;
            const norm = Math.max(0, Math.min(1, (relX - padL) / innerW));
            setHoverIdx(Math.round(norm * (props.points.length - 1)));
          }}
        >
          <defs>
            <For each={defs()}>
              {(d) => (
                <linearGradient id={d.gradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stop-color={d.color} stop-opacity="0.28" />
                  <stop offset="95%" stop-color={d.color} stop-opacity="0.01" />
                </linearGradient>
              )}
            </For>
          </defs>

          <For each={ticksY()}>
            {(v) => (
              <g>
                <line
                  x1={padL}
                  x2={W - padR}
                  y1={toY(v)}
                  y2={toY(v)}
                  stroke="currentColor"
                  stroke-opacity="0.1"
                  stroke-dasharray="3 3"
                />
                <text
                  x={padL - 8}
                  y={toY(v) + 3.5}
                  text-anchor="end"
                  fill="currentColor"
                  fill-opacity="0.48"
                  font-size="10"
                  font-family="Geist Mono, ui-monospace, monospace"
                >
                  {yAxisFmt(Number(v.toFixed(1)))}
                </text>
              </g>
            )}
          </For>

          <For each={defs()}>
            {(d) => (
              <>
                <path d={buildArea(d.key)} fill={`url(#${d.gradId})`} />
                <path
                  d={buildPath(d.key)}
                  fill="none"
                  stroke={d.color}
                  stroke-width="1.8"
                  stroke-linejoin="round"
                  stroke-linecap="round"
                />
              </>
            )}
          </For>

          <Show when={hoverIdx() !== null}>
            <line
              x1={toX(hoverIdx()!)}
              x2={toX(hoverIdx()!)}
              y1={padT}
              y2={padT + innerH}
              stroke="currentColor"
              stroke-opacity="0.25"
            />
          </Show>

          <For each={labelIndices()}>
            {(idx) => (
              <text
                x={toX(idx)}
                y={H - 6}
                text-anchor={
                  idx === 0
                    ? "start"
                    : idx === props.points.length - 1
                      ? "end"
                      : "middle"
                }
                fill="currentColor"
                fill-opacity="0.48"
                font-size="10"
                font-family="Geist Mono, ui-monospace, monospace"
              >
                {props.points[idx]?.time}
              </text>
            )}
          </For>
        </svg>
      </Show>
    </div>
  );
}

function DailyUsageBarChart(props: { rows: DailyBarRow[] }) {
  const [hoverIdx, setHoverIdx] = createSignal<number | null>(null);

  const maxMb = createMemo(() => {
    const m = props.rows.reduce((acc, r) => Math.max(acc, r.us_mb, r.eu_mb), 0);
    return niceCeil(m * 1.15, 1);
  });

  const W = 340;
  const H = 152;
  const padL = 42;
  const padR = 8;
  const padT = 10;
  const padB = 24;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;

  const active = () => {
    const idx = hoverIdx();
    return idx !== null ? props.rows[idx] ?? null : null;
  };

  return (
    <div class="space-y-2">
      <div class="flex items-center justify-between font-mono text-[11px] text-[var(--fg-muted)]">
        <div class="flex items-center gap-3">
          <span class="inline-flex items-center gap-1.5">
            <span class="h-2 w-2 rounded-xs bg-emerald-500" />
            US West
          </span>
          <span class="inline-flex items-center gap-1.5">
            <span class="h-2 w-2 rounded-xs bg-sky-500" />
            EU Central
          </span>
        </div>
        <Show when={active()}>
          {(row) => (
            <span class="text-[var(--fg-primary)] tabular-nums">
              {row().date.slice(5)} · {row().us_mb} / {row().eu_mb} MB
            </span>
          )}
        </Show>
      </div>

      <Show
        when={props.rows.length > 0}
        fallback={
          <div class="flex h-[152px] items-center justify-center rounded border border-dashed border-[var(--border-hairline)] font-mono text-xs text-[var(--fg-muted)]">
            Daily history populates after first UTC rollover
          </div>
        }
      >
        <svg viewBox={`0 0 ${W} ${H}`} class="h-[152px] w-full select-none">
          <For each={[0, maxMb() * 0.5, maxMb()]}>
            {(v) => {
              const y = padT + innerH - (v / maxMb()) * innerH;
              return (
                <g>
                  <line
                    x1={padL}
                    x2={W - padR}
                    y1={y}
                    y2={y}
                    stroke="currentColor"
                    stroke-opacity="0.1"
                    stroke-dasharray="3 3"
                  />
                  <text
                    x={padL - 6}
                    y={y + 3}
                    text-anchor="end"
                    fill="currentColor"
                    fill-opacity="0.48"
                    font-size="9.5"
                    font-family="Geist Mono, ui-monospace, monospace"
                  >
                    {v >= 10 ? `${Math.round(v)} MB` : `${v.toFixed(1)} MB`}
                  </text>
                </g>
              );
            }}
          </For>

          <For each={props.rows}>
            {(row, i) => {
              const slotW = innerW / Math.max(props.rows.length, 1);
              const x0 = padL + i() * slotW;
              const barW = Math.max(3, Math.min(12, slotW * 0.36));
              const usH = (row.us_mb / maxMb()) * innerH;
              const euH = (row.eu_mb / maxMb()) * innerH;
              const cx = x0 + slotW / 2;
              const showLabel =
                props.rows.length <= 7 ||
                i() === 0 ||
                i() === props.rows.length - 1 ||
                i() % 3 === 0;
              return (
                <g
                  onMouseEnter={() => setHoverIdx(i())}
                  onMouseLeave={() => setHoverIdx(null)}
                >
                  <rect
                    x={x0}
                    y={padT}
                    width={slotW}
                    height={innerH}
                    fill="transparent"
                  />
                  <rect
                    x={cx - barW - 1}
                    y={padT + innerH - usH}
                    width={barW}
                    height={Math.max(usH, row.us_mb > 0 ? 2 : 0)}
                    rx="2"
                    fill="#10b981"
                    opacity={hoverIdx() === null || hoverIdx() === i() ? 0.9 : 0.4}
                  />
                  <rect
                    x={cx + 1}
                    y={padT + innerH - euH}
                    width={barW}
                    height={Math.max(euH, row.eu_mb > 0 ? 2 : 0)}
                    rx="2"
                    fill="#38bdf8"
                    opacity={hoverIdx() === null || hoverIdx() === i() ? 0.9 : 0.4}
                  />
                  <Show when={showLabel}>
                    <text
                      x={cx}
                      y={H - 6}
                      text-anchor="middle"
                      fill="currentColor"
                      fill-opacity="0.48"
                      font-size="9"
                      font-family="Geist Mono, ui-monospace, monospace"
                    >
                      {row.date.slice(5)}
                    </text>
                  </Show>
                </g>
              );
            }}
          </For>
        </svg>
      </Show>
    </div>
  );
}

export function StatusPage() {
  const [data, setData] = createSignal<FleetSnapshot | null>(null);
  const [loadFailed, setLoadFailed] = createSignal(false);
  let pending: AbortController | undefined;
  onCleanup(() => pending?.abort());
  const [refreshing, setRefreshing] = createSignal(false);
  const [live, setLive] = createSignal(true);
  const [metricTab, setMetricTab] = createSignal<MetricTab>("throughput");
  const [timeframe, setTimeframe] = createSignal<Timeframe>("1h");
  const [regionFilter, setRegionFilter] = createSignal<string>("all");
  const [lockScale, setLockScale] = createSignal(true);
  const { copy: handleCopy, copied: copiedHost, failed: copyFailed } = createClipboard();
  const [browserRtts, setBrowserRtts] = createSignal<
    Record<string, number | null>
  >({});

  const fetchMetrics = async () => {
    if (pending) return;
    const controller = new AbortController();
    pending = controller;
    const timeout = window.setTimeout(() => controller.abort(), 9_000);
    setRefreshing(true);
    try {
      const res = await fetch("/api/metrics", { cache: "no-store", signal: controller.signal });
      if (!res.ok) throw new Error("Request failed");
      const next: FleetSnapshot = await res.json();
      if (!Array.isArray(next?.nodes) || !next.totals || !next.fetched_at) {
        throw new Error("Invalid snapshot");
      }
      setData(next);
      setLoadFailed(false);
    } catch {
      setLoadFailed(true);
    } finally {
      window.clearTimeout(timeout);
      pending = undefined;
      setRefreshing(false);
    }
  };

  onMount(() => {
    fetchMetrics();
  });

  createEffect(() => {
    if (!live()) return;
    const id = setInterval(fetchMetrics, 10_000);
    onCleanup(() => clearInterval(id));
  });

  const allSeries = createMemo(() => {
    const snap = data();
    return snap ? buildMergedSeries(snap.nodes, "all", timeframe()) : [];
  });

  const series = createMemo(() => {
    const snap = data();
    if (!snap) return [];
    return regionFilter() === "all"
      ? allSeries()
      : buildMergedSeries(snap.nodes, regionFilter(), timeframe());
  });

  const dailyData = createMemo(() => {
    const snap = data();
    return snap ? buildDailyHistory(snap.nodes) : [];
  });

  const yMax = createMemo(() => {
    const tab = metricTab();
    if (tab === "resources") return 100;
    const ref = lockScale() ? allSeries() : series();
    if (tab === "throughput") {
      const m = ref.reduce(
        (acc, p) => Math.max(acc, p.tx_kbps, p.rx_kbps, p.relayed_kbps),
        0,
      );
      return niceCeil(m * 1.15, lockScale() ? 10 : 1);
    }
    if (tab === "clients") {
      const m = ref.reduce((acc, p) => Math.max(acc, p.active_clients), 0);
      return niceCeil(m * 1.2, lockScale() ? 10 : 2);
    }
    const m = ref.reduce(
      (acc, p) =>
        Math.max(acc, p.packets_sent_ps, p.packets_dropped_ps, p.accepts_pm),
      0,
    );
    return niceCeil(m * 1.15, lockScale() ? 10 : 2);
  });

  return (
    <main class="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-10">
      <Show when={copyFailed()}>
        <div role="status" class="fixed inset-x-4 bottom-4 z-30 mx-auto max-w-md rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3 text-sm">
          Clipboard unavailable. Select the address to copy it.
        </div>
      </Show>
      {/* Heading & Live Controls */}
      <div class="flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] pb-6 sm:flex-row sm:items-end">
        <div>
          <div class="flex flex-wrap items-center gap-3">
            <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">
              Iroh Relay Cluster
            </h1>
            <Show when={!loadFailed() && data()}>
              {(snap) => (
                <Badge variant="outline" class="h-6 rounded-full px-2.5 font-normal">
                  <StatusIndicator
                    status={snap().overall_status}
                    label={
                      snap().overall_status === "operational"
                        ? "All systems operational"
                        : undefined
                    }
                  />
                </Badge>
              )}
            </Show>
          </div>
          <p class="mt-1.5 text-sm text-[var(--fg-secondary)]">
            End-to-end encrypted QUIC relay and NAT traversal telemetry across{" "}
            {data()?.totals.nodes_total ?? 2} regions. Relays forward encrypted traffic without storing messages.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <Show when={data()}>
            {(snap) => (
              <span class="mr-1 font-mono text-xs text-[var(--fg-muted)] tabular-nums">
                Updated{" "}
                {new Date(snap().fetched_at).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                })}
              </span>
            )}
          </Show>
          <Button
            variant="outline"
            size="sm"
            aria-pressed={live()}
            onClick={() => setLive((v) => !v)}
          >
            {live() ? <Pause class="h-3.5 w-3.5" /> : <Play class="h-3.5 w-3.5" />}
            <span>{live() ? (loadFailed() ? "Auto-retry" : "Live") : "Paused"}</span>
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={fetchMetrics}
            disabled={refreshing()}
            aria-label="Refresh metrics"
          >
            <RefreshCw class={`h-3.5 w-3.5 ${refreshing() ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      <Show when={loadFailed()}>
        <p role="status" class="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 text-sm">
          Relay metrics are unavailable. {data() ? "Showing the last successful reading. " : ""}
          {live() ? "Retrying automatically." : "Use Refresh metrics to retry."}
        </p>
      </Show>

      <Show
        when={data()}
        fallback={
          <Show when={!loadFailed()}>
            <div role="status" class="py-24 text-center font-mono text-xs text-[var(--fg-muted)]">
              Loading relay metrics…
            </div>
          </Show>
        }
      >
        {(snap) => {
          const totalSoftPct = () =>
            snap().totals.soft_limit_bytes > 0
              ? (snap().totals.tx_bytes / snap().totals.soft_limit_bytes) * 100
              : 0;
          const qadOkPct = () => {
            const total = snap().totals.qad_incoming_total;
            return total > 0
              ? `${(((total - snap().totals.qad_error_total) / total) * 100).toFixed(1)}% success`
              : "No data";
          };
          const projPct = () =>
            snap().totals.soft_limit_bytes > 0
              ? (snap().totals.projected_30d_bytes / snap().totals.soft_limit_bytes) *
                100
              : 0;

          return (
            <div class="flex flex-col gap-6">
              {/* 4 KPI Cards */}
              <section class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardHeader class="pb-2">
                    <CardDescription>Active Endpoints</CardDescription>
                    <CardTitle class="text-3xl tabular-nums">
                      {snap().totals.active_clients}
                    </CardTitle>
                  </CardHeader>
                  <CardContent class="mt-auto text-xs text-[var(--fg-muted)]">
                    {snap().totals.unique_client_keys} unique keys ·{" "}
                    {snap().totals.nodes_online}/{snap().totals.nodes_total} regions online
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader class="pb-2">
                    <CardDescription>Monthly Egress</CardDescription>
                    <CardTitle class="text-3xl tabular-nums">
                      {formatBytes(snap().totals.tx_bytes)}
                    </CardTitle>
                  </CardHeader>
                  <CardContent class="mt-auto flex flex-col gap-1.5 text-xs text-[var(--fg-muted)]">
                    <Progress value={Math.min(totalSoftPct(), 100)} class="h-1" />
                    <span class="tabular-nums">
                      {totalSoftPct().toFixed(2)}% of{" "}
                      {formatBytes(snap().totals.soft_limit_bytes)} cutoff
                    </span>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader class="pb-2">
                    <CardDescription>Current Throughput</CardDescription>
                    <CardTitle class="text-3xl tabular-nums">
                      {formatBps(snap().totals.current_tx_bps)}
                    </CardTitle>
                  </CardHeader>
                  <CardContent class="mt-auto text-xs text-[var(--fg-muted)] tabular-nums">
                    In {formatBps(snap().totals.current_rx_bps)} · Relayed{" "}
                    {formatBytes(snap().totals.relayed_bytes_total)}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader class="pb-2">
                    <CardDescription>NAT Traversal (QAD)</CardDescription>
                    <CardTitle class="text-3xl tabular-nums">
                      {snap().totals.qad_incoming_total}
                    </CardTitle>
                  </CardHeader>
                  <CardContent class="mt-auto text-xs text-[var(--fg-muted)] tabular-nums">
                    {qadOkPct()} ·{" "}
                    {formatBytes(snap().totals.ratelimited_bytes_total)} throttled
                  </CardContent>
                </Card>
              </section>

              {/* Full Live Animated Relay Topology, World Map & Iroh Lifecycle */}
              <RelayTopology
                data={snap()}
                regionFilter={regionFilter()}
                onSelectRegion={setRegionFilter}
                browserRtts={browserRtts()}
              />

              {/* Client-Side Live Browser RTT Probe */}
              <LatencyProbe nodes={snap().nodes} onMeasured={setBrowserRtts} />

              {/* Full-Width Realtime Telemetry Area Chart */}
              <Card>
                <CardHeader class="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-4 lg:flex-row lg:items-center lg:justify-between">
                  <div class="space-y-1">
                    <CardTitle class="text-base">Realtime Telemetry</CardTitle>
                    <CardDescription>
                      {timeframe() === "1h"
                        ? "Rolling 60-minute window sampled every 15 seconds"
                        : "Rolling 24-hour window aggregated in 5-minute buckets"}
                    </CardDescription>
                  </div>

                  <div class="telemetry-filters flex min-w-0 flex-wrap items-center gap-2">
                    <Tabs
                      value={metricTab()}
                      onChange={(v) => setMetricTab(v as MetricTab)}
                    >
                      <TabsList aria-label="Metric">
                        <TabsTrigger value="throughput">Throughput</TabsTrigger>
                        <TabsTrigger value="clients">Clients</TabsTrigger>
                        <TabsTrigger value="health">Health</TabsTrigger>
                        <TabsTrigger value="resources">Resources</TabsTrigger>
                      </TabsList>
                    </Tabs>

                    <Tabs
                      value={timeframe()}
                      onChange={(v) => setTimeframe(v as Timeframe)}
                    >
                      <TabsList aria-label="Time range">
                        <TabsTrigger value="1h">1h</TabsTrigger>
                        <TabsTrigger value="24h">24h</TabsTrigger>
                      </TabsList>
                    </Tabs>

                    <Tabs value={regionFilter()} onChange={setRegionFilter}>
                      <TabsList aria-label="Region">
                        <TabsTrigger value="all">All</TabsTrigger>
                        <For each={snap().nodes}>
                          {(n) => (
                            <TabsTrigger value={n.region}>{n.label}</TabsTrigger>
                          )}
                        </For>
                      </TabsList>
                    </Tabs>

                    <Show when={regionFilter() !== "all" && metricTab() !== "resources"}>
                      <Button
                        variant={lockScale() ? "secondary" : "outline"}
                        size="sm"
                        class="font-mono text-[11px]"
                        onClick={() => setLockScale((v) => !v)}
                        title="Lock Y-axis to fleet scale for apples-to-apples regional comparison, or auto-zoom to this region"
                      >
                        {lockScale() ? "Scale: Fleet" : "Scale: Zoom"}
                      </Button>
                    </Show>
                  </div>
                </CardHeader>

                <CardContent class="pt-5">
                  <SvgAreaTelemetry
                    points={series()}
                    tab={metricTab()}
                    yMax={yMax()}
                  />
                </CardContent>
              </Card>

              {/* Bottom 5-Column Split: Regional Nodes + Daily Usage & Burn Rate */}
              <section class="grid gap-6 lg:grid-cols-5">
                {/* Regional Nodes */}
                <Card class="lg:col-span-3">
                  <CardHeader class="border-b border-[var(--border-hairline)] pb-4">
                    <CardTitle class="text-base">Relay Nodes</CardTitle>
                    <CardDescription>
                      Live regional health, TLS expiry, 30-day health checks, and per-node bandwidth quotas
                    </CardDescription>
                  </CardHeader>
                  <CardContent class="divide-y divide-[var(--border-hairline)] p-0">
                    <For each={snap().nodes}>
                      {(node) => {
                        return (
                          <div class="space-y-4 p-5">
                            <div class="flex flex-wrap items-start justify-between gap-2">
                              <div class="space-y-1">
                                <div class="flex items-center gap-2">
                                  <span class="text-sm font-medium">
                                    {node.label} · {node.location}
                                  </span>
                                  <span class="font-mono text-xs text-[var(--fg-muted)]">
                                    {node.region}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleCopy(node.url)}
                                  class="inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs text-[var(--fg-muted)] transition-colors hover:text-[var(--fg-primary)]"
                                >
                                  {node.url}
                                  {copiedHost() === node.url ? (
                                    <Check class="h-3 w-3 text-emerald-500" />
                                  ) : (
                                    <Copy class="h-3 w-3 opacity-60" />
                                  )}
                                </button>
                              </div>
                              <div class="flex items-center gap-3">
                                <Show when={node.probe_ms !== null}>
                                  <span class="font-mono text-xs text-[var(--fg-muted)] tabular-nums">
                                    {node.probe_ms} ms
                                  </span>
                                </Show>
                                <StatusIndicator status={node.status} />
                              </div>
                            </div>

                            <div class="grid grid-cols-2 gap-x-6 gap-y-2 text-xs sm:grid-cols-4">
                              <div>
                                <div class="text-[var(--fg-muted)]">Active / Keys</div>
                                <div class="mt-0.5 font-mono font-medium tabular-nums">
                                  {node.relay.active_clients} / {node.relay.unique_client_keys}
                                </div>
                              </div>
                              <div>
                                <div class="text-[var(--fg-muted)]">CPU / Relay RAM</div>
                                <div class="mt-0.5 font-mono font-medium tabular-nums">
                                  {node.host.cpu_pct.toFixed(1)}% ·{" "}
                                  {node.host.relay_rss_mb.toFixed(1)} MB
                                </div>
                              </div>
                              <div>
                                <div class="text-[var(--fg-muted)]">TLS Cert</div>
                                <div class="mt-0.5 font-mono font-medium tabular-nums">
                                  {node.tls.days_left ?? "-"} days
                                </div>
                              </div>
                              <div>
                                <div class="text-[var(--fg-muted)]">
                                  Uptime · v{node.relay.version}
                                </div>
                                <div class="mt-0.5 font-mono font-medium tabular-nums">
                                  {formatUptime(node.uptime_secs)}
                                </div>
                              </div>
                            </div>

                            <div class="space-y-1.5">
                              <div class="flex items-center justify-between text-xs">
                                <span class="text-[var(--fg-muted)]">Monthly egress</span>
                                <span class="font-mono text-[var(--fg-muted)] tabular-nums">
                                  {formatBytes(node.quota.tx_bytes)} / 900 GB (
                                  {node.quota.pct_soft.toFixed(2)}%)
                                </span>
                              </div>
                              <Progress value={Math.min(node.quota.pct_soft, 100)} />
                            </div>

                            <Show when={node.uptime_days && node.uptime_days.length > 0}>
                              <div class="space-y-1.5">
                                <div class="flex items-center justify-between text-xs">
                                  <span class="text-[var(--fg-muted)]">30-day health checks</span>
                                  <span class="font-mono tabular-nums">
                                    {observedHealth(node.uptime_days ?? [])}
                                  </span>
                                </div>
                                <div
                                  class="flex h-4 items-stretch gap-[3px]"
                                  aria-label={`30-day health checks for ${node.label}`}
                                >
                                  <For each={node.uptime_days}>
                                    {(day) => {
                                      const barColor =
                                        day.pct === null
                                          ? "bg-[var(--bg-surface)]"
                                          : day.pct >= 99
                                            ? "bg-emerald-500/85 hover:bg-emerald-400"
                                            : day.pct >= 95
                                              ? "bg-amber-500/85 hover:bg-amber-400"
                                              : "bg-rose-500/85 hover:bg-rose-400";
                                      const tip =
                                        day.pct === null
                                          ? `${day.date} · No data`
                                          : `${day.date} · ${day.pct}% operational (${day.ok}/${day.total} checks)`;
                                      return (
                                        <span
                                          title={tip}
                                          class={`flex-1 rounded-[2px] transition-colors ${barColor}`}
                                        />
                                      );
                                    }}
                                  </For>
                                </div>
                                <div class="flex items-center justify-between font-mono text-[10px] text-[var(--fg-muted)]">
                                  <span>30 days ago</span>
                                  <span>Today</span>
                                </div>
                              </div>
                            </Show>
                          </div>
                        );
                      }}
                    </For>
                  </CardContent>
                </Card>

                {/* Daily Egress & Guardrails */}
                <Card class="lg:col-span-2">
                  <CardHeader class="border-b border-[var(--border-hairline)] pb-4">
                    <CardTitle class="text-base">Daily Usage &amp; Burn Rate</CardTitle>
                    <CardDescription>
                      Daily egress delta and 30-day projection (
                      {snap().nodes[0]?.quota.month_utc})
                    </CardDescription>
                  </CardHeader>
                  <CardContent class="space-y-5 pt-5">
                    <DailyUsageBarChart rows={dailyData()} />

                    <div class="space-y-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 text-xs">
                      <div class="flex items-center justify-between">
                        <span class="font-medium">Projected 30-day pace</span>
                        <span class="font-mono font-medium tabular-nums">
                          {formatBytes(snap().totals.projected_30d_bytes)} /{" "}
                          {formatBytes(snap().totals.soft_limit_bytes)}
                        </span>
                      </div>
                      <Progress value={Math.min(projPct(), 100)} />
                      <div class="flex items-center justify-between text-[11px] text-[var(--fg-muted)] tabular-nums">
                        <span>{projPct().toFixed(2)}% of auto-cutoff</span>
                        <span>
                          AWS free pool: {formatBytes(snap().totals.aws_quota_bytes)}
                        </span>
                      </div>
                    </div>

                    <dl class="divide-y divide-[var(--border-hairline)] text-xs">
                      <div class="flex items-center justify-between py-2.5">
                        <dt class="text-[var(--fg-muted)]">Access control</dt>
                        <dd class="font-mono font-medium">Per-app bearer token</dd>
                      </div>
                      <div class="flex items-center justify-between py-2.5">
                        <dt class="text-[var(--fg-muted)]">Per-client limit</dt>
                        <dd class="font-mono font-medium">2 MiB/s · 10 MiB burst</dd>
                      </div>
                      <div class="flex items-center justify-between py-2.5">
                        <dt class="text-[var(--fg-muted)]">Host rate ceiling</dt>
                        <dd class="font-mono font-medium">50 Mbit/s · TCP BBR</dd>
                      </div>
                      <div class="flex items-center justify-between py-2.5">
                        <dt class="text-[var(--fg-muted)]">Monthly auto-cutoff</dt>
                        <dd class="font-mono font-medium">900 GB / node (1 TB AWS)</dd>
                      </div>
                      <div class="flex items-center justify-between py-2.5">
                        <dt class="text-[var(--fg-muted)]">Discovery TXT</dt>
                        <dd class="font-mono font-medium">
                          <button
                            type="button"
                            onClick={() => handleCopy("relays.atlify.com")}
                            class="inline-flex cursor-pointer items-center gap-1.5 transition-colors hover:text-[var(--fg-primary)]"
                            title="Copy DNS TXT discovery hostname"
                          >
                            relays.atlify.com
                            {copiedHost() === "relays.atlify.com" ? (
                              <Check class="h-3 w-3 text-emerald-500" />
                            ) : (
                              <Copy class="h-3 w-3 opacity-60" />
                            )}
                          </button>
                        </dd>
                      </div>
                    </dl>

                    <div class="flex items-center justify-between border-t border-[var(--border-hairline)] pt-3 font-mono text-[11px] text-[var(--fg-muted)]">
                      <a
                        href="/api/badge.svg"
                        target="_blank"
                        rel="noreferrer"
                        class="hover:text-[var(--fg-primary)]"
                      >
                        /api/badge.svg ↗
                      </a>
                      <a
                        href="https://github.com/atlifylabs/relay"
                        target="_blank"
                        rel="noreferrer"
                        class="hover:text-[var(--fg-primary)]"
                      >
                        atlifylabs/relay ↗
                      </a>
                    </div>
                  </CardContent>
                </Card>
              </section>
            </div>
          );
        }}
      </Show>
    </main>
  );
}
