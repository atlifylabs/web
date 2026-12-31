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
import { REGION_COORDS, WORLD_DOTS, projectLatLon } from "../lib/world-dots";

type MetricTab = "throughput" | "clients" | "health" | "resources";
type Timeframe = "1h" | "24h";
type VizMode = "map" | "lifecycle";

const LIFECYCLE_PHASES = [
  {
    id: 0,
    label: "1. Relay Handshake",
    badge: "RELAYED · TLS 1.3",
    caption:
      "Endpoints connect through the closest Atlify relay over encrypted QUIC while exchanging signed peer addresses.",
  },
  {
    id: 1,
    label: "2. QAD Hole-Punch",
    badge: "QAD · UDP 7842",
    caption:
      "Relays report observed external UDP ports so both peers fire simultaneous NAT traversal probes without interrupting traffic.",
  },
  {
    id: 2,
    label: "3. Direct QUIC",
    badge: "DIRECT P2P · QUIC",
    caption:
      "A direct peer-to-peer QUIC tunnel locks in across both NATs. The relay drops to standby while traffic streams device-to-device.",
  },
] as const;

function statusDotClass(
  status: NodeSnapshot["status"] | FleetSnapshot["overall_status"],
): string {
  if (status === "operational") return "bg-emerald-500";
  if (status === "degraded" || status === "quota_paused") return "bg-amber-500";
  return "bg-rose-500";
}

function statusLabel(
  status: NodeSnapshot["status"] | FleetSnapshot["overall_status"],
): string {
  if (status === "operational") return "Operational";
  if (status === "quota_paused") return "Quota paused";
  if (status === "degraded") return "Degraded";
  return "Unreachable";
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

async function measureNodeRtt(url: string): Promise<number | null> {
  const endpoint = `${url.replace(/\/$/, "")}/ping`;
  try {
    await fetch(`${endpoint}?w=${Date.now()}`, { cache: "no-store", mode: "cors" });
    const samples: number[] = [];
    for (let i = 0; i < 2; i++) {
      const t0 = performance.now();
      const res = await fetch(`${endpoint}?t=${Date.now()}-${i}`, {
        cache: "no-store",
        mode: "cors",
      });
      if (res.ok) samples.push(Math.round(performance.now() - t0));
    }
    return samples.length > 0 ? Math.min(...samples) : null;
  } catch {
    return null;
  }
}

interface ChartSeriesDef {
  key: keyof MergedPoint;
  label: string;
  color: string;
  unit: string;
}

const CHART_DEFS: Record<MetricTab, ChartSeriesDef[]> = {
  throughput: [
    { key: "tx_kbps", label: "Outbound", color: "#10b981", unit: "KB/s" },
    { key: "rx_kbps", label: "Inbound", color: "#38bdf8", unit: "KB/s" },
    { key: "relayed_kbps", label: "Relayed", color: "#a1a1aa", unit: "KB/s" },
  ],
  clients: [
    { key: "active_clients", label: "Active endpoints", color: "#10b981", unit: "" },
  ],
  health: [
    { key: "packets_sent_ps", label: "Packets/s", color: "#10b981", unit: "/s" },
    { key: "accepts_pm", label: "Connects/min", color: "#38bdf8", unit: "/m" },
    { key: "packets_dropped_ps", label: "Dropped/s", color: "#f43f5e", unit: "/s" },
  ],
  resources: [
    { key: "cpu_pct", label: "CPU %", color: "#f59e0b", unit: "%" },
    { key: "mem_pct", label: "Memory %", color: "#38bdf8", unit: "%" },
  ],
};

function SvgTelemetryChart(props: {
  points: MergedPoint[];
  tab: MetricTab;
}) {
  const [hoverIdx, setHoverIdx] = createSignal<number | null>(null);
  const defs = () => CHART_DEFS[props.tab];

  const maxVal = createMemo(() => {
    if (props.tab === "resources") return 100;
    let m = 0;
    for (const pt of props.points) {
      for (const d of defs()) {
        const v = Number(pt[d.key] ?? 0);
        if (v > m) m = v;
      }
    }
    return Math.max(m * 1.18, 4);
  });

  const W = 820;
  const H = 210;
  const padL = 44;
  const padR = 14;
  const padT = 14;
  const padB = 26;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;

  const toX = (i: number) =>
    props.points.length <= 1
      ? padL
      : padL + (i / (props.points.length - 1)) * innerW;
  const toY = (v: number) => padT + innerH - (Math.min(v, maxVal()) / maxVal()) * innerH;

  const linePath = (key: keyof MergedPoint) => {
    if (props.points.length === 0) return "";
    return props.points
      .map((pt, i) => `${i === 0 ? "M" : "L"}${toX(i).toFixed(1)},${toY(Number(pt[key] ?? 0)).toFixed(1)}`)
      .join(" ");
  };

  const areaPath = (key: keyof MergedPoint) => {
    if (props.points.length === 0) return "";
    const top = linePath(key);
    const lastX = toX(props.points.length - 1).toFixed(1);
    const baseY = (padT + innerH).toFixed(1);
    return `${top} L${lastX},${baseY} L${padL},${baseY} Z`;
  };

  const activePoint = () => {
    const idx = hoverIdx();
    if (idx === null || idx < 0 || idx >= props.points.length) return null;
    return props.points[idx];
  };

  const ticksY = createMemo(() => {
    const top = maxVal();
    return [0, top * 0.5, top];
  });

  const labelIndices = createMemo(() => {
    const n = props.points.length;
    if (n === 0) return [];
    if (n <= 4) return props.points.map((_, i) => i);
    return [0, Math.floor(n * 0.33), Math.floor(n * 0.66), n - 1];
  });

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
                    <span class="font-semibold text-[var(--fg-primary)]">
                      {Number(pt()[d.key] ?? 0).toFixed(d.unit === "" ? 0 : 1)}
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
            <span class="font-mono text-[11px] text-[var(--fg-muted)]">{pt().time}</span>
          )}
        </Show>
      </div>

      <Show
        when={props.points.length > 0}
        fallback={
          <div class="flex h-52 items-center justify-center rounded border border-dashed border-[var(--border-hairline)] font-mono text-xs text-[var(--fg-muted)]">
            Waiting for telemetry samples...
          </div>
        }
      >
        <svg
          viewBox={`0 0 ${W} ${H}`}
          class="h-52 w-full select-none"
          onMouseLeave={() => setHoverIdx(null)}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = ((e.clientX - rect.left) / rect.width) * W;
            const norm = Math.max(0, Math.min(1, (relX - padL) / innerW));
            setHoverIdx(Math.round(norm * (props.points.length - 1)));
          }}
        >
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
                  fill-opacity="0.45"
                  font-size="10"
                  font-family="ui-monospace, monospace"
                >
                  {v >= 10 ? Math.round(v) : v.toFixed(1)}
                </text>
              </g>
            )}
          </For>

          <For each={defs()}>
            {(d) => (
              <>
                <path d={areaPath(d.key)} fill={d.color} fill-opacity="0.09" />
                <path
                  d={linePath(d.key)}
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
                text-anchor={idx === 0 ? "start" : idx === props.points.length - 1 ? "end" : "middle"}
                fill="currentColor"
                fill-opacity="0.45"
                font-size="10"
                font-family="ui-monospace, monospace"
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

export function StatusPage() {
  const [data, setData] = createSignal<FleetSnapshot | null>(null);
  const [loading, setLoading] = createSignal(true);
  const [refreshing, setRefreshing] = createSignal(false);
  const [live, setLive] = createSignal(true);
  const [metricTab, setMetricTab] = createSignal<MetricTab>("throughput");
  const [timeframe, setTimeframe] = createSignal<Timeframe>("1h");
  const [regionFilter, setRegionFilter] = createSignal<string>("all");
  const [vizMode, setVizMode] = createSignal<VizMode>("map");
  const [phase, setPhase] = createSignal(0);
  const [rtts, setRtts] = createSignal<Record<string, number | null>>({});
  const [probing, setProbing] = createSignal(false);
  const [copiedUrl, setCopiedUrl] = createSignal<string | null>(null);

  const fetchMetrics = async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/metrics", { cache: "no-store" });
      if (res.ok) {
        const next = (await res.json()) as FleetSnapshot;
        setData(next);
      }
    } catch {
      // keep previous snapshot
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const runProbe = async (nodes: NodeSnapshot[]) => {
    if (nodes.length === 0) return;
    setProbing(true);
    const entries = await Promise.all(
      nodes.map(async (n) => [n.region, await measureNodeRtt(n.url)] as const),
    );
    const out: Record<string, number | null> = {};
    for (const [region, ms] of entries) out[region] = ms;
    setRtts(out);
    setProbing(false);
  };

  onMount(() => {
    fetchMetrics().then(() => {
      const snap = data();
      if (snap) runProbe(snap.nodes);
    });
  });

  createEffect(() => {
    if (!live()) return;
    const id = setInterval(fetchMetrics, 10_000);
    onCleanup(() => clearInterval(id));
  });

  const mergedSeries = createMemo(() => {
    const snap = data();
    if (!snap) return [];
    return buildMergedSeries(snap.nodes, regionFilter(), timeframe());
  });

  const mapNodes = createMemo(() => {
    const snap = data();
    if (!snap) return [];
    return snap.nodes.map((node) => {
      const coord = REGION_COORDS[node.region] ?? {
        lat: 20,
        lon: 0,
        shortName: node.label,
      };
      const pt = projectLatLon(coord.lat, coord.lon);
      return { node, coord, x: pt.x, y: pt.y };
    });
  });

  const mapArcPath = createMemo(() => {
    const list = mapNodes();
    if (list.length < 2) return "";
    const a = list[0];
    const b = list[1];
    const midX = (a.x + b.x) / 2;
    const midY = Math.min(a.y, b.y) - 52;
    return `M ${a.x} ${a.y} Q ${midX.toFixed(1)} ${midY.toFixed(1)}, ${b.x} ${b.y}`;
  });

  const fastestNode = createMemo(() => {
    const snap = data();
    if (!snap) return null;
    const cur = rtts();
    const valid = snap.nodes
      .map((n) => ({ node: n, ms: cur[n.region] }))
      .filter((x): x is { node: NodeSnapshot; ms: number } => typeof x.ms === "number")
      .sort((a, b) => a.ms - b.ms);
    return valid[0] ?? null;
  });

  const handleCopy = (url: string) => {
    navigator.clipboard?.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl((c) => (c === url ? null : c)), 1500);
  };

  return (
    <main class="mx-auto max-w-5xl px-6 py-12 sm:py-16">
      {/* Header Row */}
      <div class="flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] pb-8 sm:flex-row sm:items-end">
        <div>
          <div class="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
            Iroh 1.7 Relay Fleet · Zero-Inbound Telemetry
          </div>
          <h1 class="mt-1 text-3xl font-semibold tracking-tight">Relay Status</h1>
          <p class="mt-2 max-w-xl text-sm text-[var(--fg-secondary)]">
            Encrypted QUIC relay and NAT traversal telemetry across dual-region AWS Lightsail
            nodes. Relays forward TLS 1.3 traffic only and never store payloads or peer logs.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <Show when={data()}>
            {(snap) => (
              <span class="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 font-mono text-xs">
                <span class={`h-2 w-2 rounded-full ${statusDotClass(snap().overall_status)}`} />
                <span>
                  {snap().overall_status === "operational"
                    ? "All systems operational"
                    : statusLabel(snap().overall_status)}
                </span>
              </span>
            )}
          </Show>

          <button
            type="button"
            onClick={() => setLive((v) => !v)}
            class="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-xs text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]"
          >
            {live() ? "Live (10s)" : "Paused"}
          </button>

          <button
            type="button"
            onClick={fetchMetrics}
            disabled={refreshing()}
            class="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-xs text-[var(--fg-secondary)] hover:text-[var(--fg-primary)] disabled:opacity-50"
          >
            {refreshing() ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      <Show
        when={!loading() && data()}
        fallback={
          <div class="py-20 text-center font-mono text-xs text-[var(--fg-muted)]">
            Loading live relay telemetry...
          </div>
        }
      >
        {(snap) => {
          const softPct = () =>
            snap().totals.soft_limit_bytes > 0
              ? (snap().totals.tx_bytes / snap().totals.soft_limit_bytes) * 100
              : 0;
          const qadOkPct = () =>
            snap().totals.qad_incoming_total > 0
              ? (
                  ((snap().totals.qad_incoming_total - snap().totals.qad_error_total) /
                    snap().totals.qad_incoming_total) *
                  100
                ).toFixed(1)
              : "100";

          return (
            <div class="mt-8 space-y-8">
              {/* 4 KPI Cards */}
              <section class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                  <div class="font-mono text-xs text-[var(--fg-muted)]">Active Endpoints</div>
                  <div class="mt-2 font-mono text-3xl font-semibold tabular-nums">
                    {snap().totals.active_clients}
                  </div>
                  <div class="mt-2 text-xs text-[var(--fg-muted)]">
                    {snap().totals.unique_client_keys} unique keys · {snap().totals.nodes_online}/
                    {snap().totals.nodes_total} online
                  </div>
                </div>

                <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                  <div class="font-mono text-xs text-[var(--fg-muted)]">Monthly Egress</div>
                  <div class="mt-2 font-mono text-3xl font-semibold tabular-nums">
                    {formatBytes(snap().totals.tx_bytes)}
                  </div>
                  <div class="mt-2 space-y-1.5">
                    <div class="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface)]">
                      <div
                        class="h-full rounded-full bg-[var(--fg-primary)]"
                        style={{ width: `${Math.min(100, Math.max(2, softPct()))}%` }}
                      />
                    </div>
                    <div class="text-xs text-[var(--fg-muted)] tabular-nums">
                      {softPct().toFixed(2)}% of {formatBytes(snap().totals.soft_limit_bytes)} cap
                    </div>
                  </div>
                </div>

                <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                  <div class="font-mono text-xs text-[var(--fg-muted)]">Current Throughput</div>
                  <div class="mt-2 font-mono text-3xl font-semibold tabular-nums">
                    {formatBps(snap().totals.current_tx_bps)}
                  </div>
                  <div class="mt-2 text-xs text-[var(--fg-muted)] tabular-nums">
                    In {formatBps(snap().totals.current_rx_bps)} · Relayed{" "}
                    {formatBytes(snap().totals.relayed_bytes_total)}
                  </div>
                </div>

                <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                  <div class="font-mono text-xs text-[var(--fg-muted)]">NAT Traversal (QAD)</div>
                  <div class="mt-2 font-mono text-3xl font-semibold tabular-nums">
                    {snap().totals.qad_incoming_total}
                  </div>
                  <div class="mt-2 text-xs text-[var(--fg-muted)] tabular-nums">
                    {qadOkPct()}% success · {formatBytes(snap().totals.ratelimited_bytes_total)}{" "}
                    throttled
                  </div>
                </div>
              </section>

              {/* Dotted World Map & Iroh Upgrade Lifecycle */}
              <section class="overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                <div class="flex flex-col justify-between gap-3 border-b border-[var(--border-hairline)] px-4 py-3 sm:flex-row sm:items-center">
                  <div>
                    <div class="text-sm font-medium">Global Relay Topology</div>
                    <p class="text-xs text-[var(--fg-muted)]">
                      Click a relay region to filter telemetry charts below.
                    </p>
                  </div>
                  <div class="inline-flex items-center self-start rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5 font-mono text-xs">
                    <button
                      type="button"
                      onClick={() => setVizMode("map")}
                      class={`rounded px-2.5 py-1 ${
                        vizMode() === "map"
                          ? "bg-[var(--bg-canvas)] font-medium text-[var(--fg-primary)]"
                          : "text-[var(--fg-muted)] hover:text-[var(--fg-primary)]"
                      }`}
                    >
                      World Map
                    </button>
                    <button
                      type="button"
                      onClick={() => setVizMode("lifecycle")}
                      class={`rounded px-2.5 py-1 ${
                        vizMode() === "lifecycle"
                          ? "bg-[var(--bg-canvas)] font-medium text-[var(--fg-primary)]"
                          : "text-[var(--fg-muted)] hover:text-[var(--fg-primary)]"
                      }`}
                    >
                      How Iroh Upgrades
                    </button>
                  </div>
                </div>

                <Show
                  when={vizMode() === "map"}
                  fallback={
                    <div class="p-6">
                      <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <For each={LIFECYCLE_PHASES}>
                          {(step) => (
                            <button
                              type="button"
                              onClick={() => setPhase(step.id)}
                              class={`rounded-lg border p-4 text-left transition-colors ${
                                phase() === step.id
                                  ? "border-[var(--border-strong)] bg-[var(--bg-surface)]"
                                  : "border-[var(--border-hairline)] hover:border-[var(--border-strong)]"
                              }`}
                            >
                              <div class="font-mono text-[11px] text-[var(--fg-muted)]">
                                {step.badge}
                              </div>
                              <div class="mt-1 text-sm font-semibold">{step.label}</div>
                              <p class="mt-2 text-xs leading-relaxed text-[var(--fg-secondary)]">
                                {step.caption}
                              </p>
                            </button>
                          )}
                        </For>
                      </div>
                    </div>
                  }
                >
                  <div class="p-3 sm:p-4">
                    <svg viewBox="0 0 960 338" class="h-auto w-full rounded bg-zinc-950">
                      <For each={WORLD_DOTS}>
                        {([x, y]) => <circle cx={x} cy={y} r="1.7" fill="#3f3f46" />}
                      </For>

                      <Show when={mapArcPath()}>
                        <path
                          d={mapArcPath()}
                          fill="none"
                          stroke="#38bdf8"
                          stroke-width="1.6"
                          stroke-dasharray="5 5"
                          stroke-opacity="0.7"
                        />
                      </Show>

                      <For each={mapNodes()}>
                        {(item) => {
                          const selected = () => regionFilter() === item.node.region;
                          const color = () =>
                            item.node.status === "operational"
                              ? "#10b981"
                              : item.node.status === "unreachable"
                                ? "#f43f5e"
                                : "#f59e0b";
                          const rtt = () => rtts()[item.node.region];
                          return (
                            <g
                              class="cursor-pointer"
                              onClick={() =>
                                setRegionFilter((cur) =>
                                  cur === item.node.region ? "all" : item.node.region,
                                )
                              }
                            >
                              <circle
                                cx={item.x}
                                cy={item.y}
                                r={selected() ? 15 : 11}
                                fill={color()}
                                fill-opacity="0.2"
                              />
                              <circle
                                cx={item.x}
                                cy={item.y}
                                r="5.5"
                                fill={color()}
                                stroke="#09090b"
                                stroke-width="2"
                              />
                              <rect
                                x={item.x - 62}
                                y={item.y + 12}
                                width="124"
                                height="34"
                                rx="6"
                                fill="#18181b"
                                stroke={selected() ? "#38bdf8" : "#27272a"}
                                stroke-width="1.2"
                              />
                              <text
                                x={item.x}
                                y={item.y + 26}
                                text-anchor="middle"
                                fill="#fafafa"
                                font-size="11"
                                font-weight="600"
                                font-family="ui-monospace, monospace"
                              >
                                {item.node.label}
                              </text>
                              <text
                                x={item.x}
                                y={item.y + 39}
                                text-anchor="middle"
                                fill="#a1a1aa"
                                font-size="9.5"
                                font-family="ui-monospace, monospace"
                              >
                                {item.node.relay.active_clients} active
                                {typeof rtt() === "number" ? ` · ${rtt()}ms` : ""}
                              </text>
                            </g>
                          );
                        }}
                      </For>
                    </svg>
                  </div>
                </Show>
              </section>

              {/* Browser Latency Probe */}
              <section class="flex flex-col justify-between gap-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 sm:flex-row sm:items-center">
                <div>
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="text-sm font-medium">Your Latency to Atlify Relays</span>
                    <Show when={fastestNode()}>
                      {(f) => (
                        <span class="rounded bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                          Closest: {f().node.label} ({f().ms} ms)
                        </span>
                      )}
                    </Show>
                  </div>
                  <p class="mt-0.5 text-xs text-[var(--fg-muted)]">
                    Measured directly from your browser via <code class="font-mono">/ping</code> ·
                    never logged.
                  </p>
                </div>

                <div class="flex flex-wrap items-center gap-4">
                  <For each={snap().nodes}>
                    {(node) => {
                      const ms = () => rtts()[node.region];
                      return (
                        <div class="font-mono text-xs">
                          <span class="text-[var(--fg-muted)]">{node.label}: </span>
                          <span class="font-semibold tabular-nums">
                            {typeof ms() === "number" ? `${ms()} ms` : probing() ? "..." : "-"}
                          </span>
                        </div>
                      );
                    }}
                  </For>
                  <button
                    type="button"
                    onClick={() => runProbe(snap().nodes)}
                    disabled={probing()}
                    class="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-xs text-[var(--fg-secondary)] hover:text-[var(--fg-primary)] disabled:opacity-50"
                  >
                    Re-test
                  </button>
                </div>
              </section>

              {/* Realtime Telemetry Chart */}
              <section class="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-5">
                <div class="flex flex-col justify-between gap-3 border-b border-[var(--border-hairline)] pb-4 sm:flex-row sm:items-center">
                  <div>
                    <h2 class="text-base font-medium">Realtime Telemetry</h2>
                    <p class="text-xs text-[var(--fg-muted)]">
                      {timeframe() === "1h"
                        ? "Rolling 60-minute window sampled every 15 seconds"
                        : "Rolling 24-hour window in 5-minute buckets"}
                    </p>
                  </div>

                  <div class="flex flex-wrap items-center gap-2 font-mono text-xs">
                    <div class="inline-flex rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5">
                      {(["throughput", "clients", "health", "resources"] as const).map((t) => (
                        <button
                          type="button"
                          onClick={() => setMetricTab(t)}
                          class={`rounded px-2 py-1 capitalize ${
                            metricTab() === t
                              ? "bg-[var(--bg-canvas)] font-medium text-[var(--fg-primary)]"
                              : "text-[var(--fg-muted)] hover:text-[var(--fg-primary)]"
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>

                    <div class="inline-flex rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5">
                      {(["1h", "24h"] as const).map((tf) => (
                        <button
                          type="button"
                          onClick={() => setTimeframe(tf)}
                          class={`rounded px-2 py-1 ${
                            timeframe() === tf
                              ? "bg-[var(--bg-canvas)] font-medium text-[var(--fg-primary)]"
                              : "text-[var(--fg-muted)] hover:text-[var(--fg-primary)]"
                          }`}
                        >
                          {tf}
                        </button>
                      ))}
                    </div>

                    <div class="inline-flex rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5">
                      <button
                        type="button"
                        onClick={() => setRegionFilter("all")}
                        class={`rounded px-2 py-1 ${
                          regionFilter() === "all"
                            ? "bg-[var(--bg-canvas)] font-medium text-[var(--fg-primary)]"
                            : "text-[var(--fg-muted)] hover:text-[var(--fg-primary)]"
                        }`}
                      >
                        All
                      </button>
                      <For each={snap().nodes}>
                        {(n) => (
                          <button
                            type="button"
                            onClick={() => setRegionFilter(n.region)}
                            class={`rounded px-2 py-1 ${
                              regionFilter() === n.region
                                ? "bg-[var(--bg-canvas)] font-medium text-[var(--fg-primary)]"
                                : "text-[var(--fg-muted)] hover:text-[var(--fg-primary)]"
                            }`}
                          >
                            {n.label}
                          </button>
                        )}
                      </For>
                    </div>
                  </div>
                </div>

                <div class="mt-4">
                  <SvgTelemetryChart points={mergedSeries()} tab={metricTab()} />
                </div>
              </section>

              {/* Per-Node Regional Details & 30-Day Uptime */}
              <section class="grid grid-cols-1 gap-4 md:grid-cols-2">
                <For each={snap().nodes}>
                  {(node) => (
                    <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-5">
                      <div class="flex items-start justify-between gap-3">
                        <div>
                          <div class="flex items-center gap-2">
                            <span class="text-base font-semibold">{node.label}</span>
                            <span class="font-mono text-xs text-[var(--fg-muted)]">
                              {node.region}
                            </span>
                          </div>
                          <div class="text-xs text-[var(--fg-muted)]">{node.location}</div>
                        </div>

                        <span class="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-0.5 font-mono text-[11px]">
                          <span class={`h-1.5 w-1.5 rounded-full ${statusDotClass(node.status)}`} />
                          <span>{statusLabel(node.status)}</span>
                        </span>
                      </div>

                      <div class="mt-3 flex items-center justify-between gap-2 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono text-xs">
                        <span class="truncate text-[var(--fg-secondary)]">{node.url}</span>
                        <button
                          type="button"
                          onClick={() => handleCopy(node.url)}
                          class="shrink-0 text-[11px] text-[var(--fg-muted)] hover:text-[var(--fg-primary)]"
                        >
                          {copiedUrl() === node.url ? "Copied" : "Copy"}
                        </button>
                      </div>

                      <div class="mt-4 grid grid-cols-3 gap-3 font-mono text-xs">
                        <div>
                          <div class="text-[11px] text-[var(--fg-muted)]">Clients</div>
                          <div class="mt-0.5 font-semibold">{node.relay.active_clients}</div>
                        </div>
                        <div>
                          <div class="text-[11px] text-[var(--fg-muted)]">Uptime</div>
                          <div class="mt-0.5 font-semibold">{formatUptime(node.uptime_secs)}</div>
                        </div>
                        <div>
                          <div class="text-[11px] text-[var(--fg-muted)]">TLS Cert</div>
                          <div class="mt-0.5 font-semibold">
                            {node.tls.days_left !== null ? `${node.tls.days_left}d left` : "-"}
                          </div>
                        </div>
                        <div>
                          <div class="text-[11px] text-[var(--fg-muted)]">CPU / RAM</div>
                          <div class="mt-0.5 font-semibold">
                            {node.host.cpu_pct.toFixed(0)}% · {node.host.relay_rss_mb} MB
                          </div>
                        </div>
                        <div>
                          <div class="text-[11px] text-[var(--fg-muted)]">Egress</div>
                          <div class="mt-0.5 font-semibold">{formatBytes(node.quota.tx_bytes)}</div>
                        </div>
                        <div>
                          <div class="text-[11px] text-[var(--fg-muted)]">30d Pace</div>
                          <div class="mt-0.5 font-semibold">
                            {formatBytes(node.quota.projected_30d_bytes)}
                          </div>
                        </div>
                      </div>

                      {/* 30-Day Uptime Strip */}
                      <Show when={node.uptime_days && node.uptime_days.length > 0}>
                        <div class="mt-4 border-t border-[var(--border-hairline)] pt-3">
                          <div class="mb-1.5 flex items-center justify-between font-mono text-[11px] text-[var(--fg-muted)]">
                            <span>30-day availability</span>
                            <span>iroh-relay v{node.relay.version}</span>
                          </div>
                          <div class="flex items-center gap-0.5">
                            <For each={node.uptime_days}>
                              {(day) => (
                                <div
                                  title={`${day.date}: ${day.pct !== null ? `${day.pct}%` : "No data"}`}
                                  class={`h-4 flex-1 rounded-[2px] ${
                                    day.pct === null
                                      ? "bg-[var(--bg-surface)]"
                                      : day.pct >= 99
                                        ? "bg-emerald-500"
                                        : day.pct >= 95
                                          ? "bg-amber-500"
                                          : "bg-rose-500"
                                  }`}
                                />
                              )}
                            </For>
                          </div>
                        </div>
                      </Show>
                    </div>
                  )}
                </For>
              </section>

              <p class="text-right font-mono text-[11px] text-[var(--fg-muted)]">
                Last fetched {new Date(snap().fetched_at).toLocaleTimeString()} ·{" "}
                <a
                  href="https://github.com/atlifylabs/relay"
                  target="_blank"
                  rel="noreferrer"
                  class="underline hover:text-[var(--fg-primary)]"
                >
                  atlifylabs/relay ↗
                </a>
              </p>
            </div>
          );
        }}
      </Show>
    </main>
  );
}
