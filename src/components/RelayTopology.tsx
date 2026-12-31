import { Card, Tabs, TabsList, TabsTrigger, useIsDark } from "@atlify/ui";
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
  type FleetSnapshot,
  type NodeSnapshot,
} from "../lib/status-types";
import { REGION_COORDS, WORLD_DOTS, projectLatLon } from "../lib/world-dots";

type VizMode = "live" | "map" | "lifecycle";

interface RelayTopologyProps {
  data: FleetSnapshot;
  regionFilter: string;
  onSelectRegion: (region: string) => void;
  browserRtts?: Record<string, number | null>;
}

const LIFECYCLE_PHASES = [
  {
    id: 0,
    label: "1. Relay Handshake",
    badge: "RELAYED · TLS 1.3",
    darkColor: "#38bdf8",
    lightColor: "#0284c7",
    caption:
      "Endpoints connect through the closest Atlify relay over end-to-end encrypted QUIC while exchanging signed peer addresses.",
    duration: 4200,
  },
  {
    id: 1,
    label: "2. QAD Hole-Punch",
    badge: "QAD · HOLE-PUNCHING",
    darkColor: "#fbbf24",
    lightColor: "#d97706",
    caption:
      "Relays report observed external UDP ports (7842/udp) so both peers fire simultaneous NAT traversal probes with zero interruption.",
    duration: 3600,
  },
  {
    id: 2,
    label: "3. Direct QUIC",
    badge: "DIRECT P2P · QUIC",
    darkColor: "#34d399",
    lightColor: "#059669",
    caption:
      "A direct peer-to-peer QUIC tunnel locks in across both NATs. The Atlify relay drops to standby while traffic streams device-to-device.",
    duration: 4600,
  },
] as const;

const LEFT_PEERS = [
  { label: "Endpoint #1", sub: "QUIC · E2EE", x: 30, y: 58 },
  { label: "Endpoint #2", sub: "QUIC · E2EE", x: 18, y: 112 },
  { label: "Endpoint #3", sub: "QUIC · E2EE", x: 30, y: 166 },
];

const RIGHT_PEERS = [
  { label: "Endpoint #1", sub: "QUIC · E2EE", x: 814, y: 58 },
  { label: "Endpoint #2", sub: "QUIC · E2EE", x: 826, y: 112 },
  { label: "Endpoint #3", sub: "QUIC · E2EE", x: 814, y: 166 },
];

function latestThroughputBps(node: NodeSnapshot | undefined): number {
  if (!node || node.series.length === 0) return 0;
  const last = node.series[node.series.length - 1];
  return (last.tx_bps || 0) + (last.rx_bps || 0);
}

export function RelayTopology(props: RelayTopologyProps) {
  const isDark = useIsDark();
  const [mode, setMode] = createSignal<VizMode>("live");
  const [phase, setPhase] = createSignal<number>(0);

  let autoCycle = true;
  let phaseStart = 0;
  let svgRef: SVGSVGElement | undefined;
  let packetLayerRef: SVGGElement | undefined;

  // Dual Light / Dark blueprint palette
  const pal = createMemo(() =>
    isDark()
      ? {
          stageBg: "#090c12",
          dotGrid: "rgba(148, 163, 184, 0.14)",
          headerText: "#64748b",
          pillFill: "#111622",
          pillStroke: "#243045",
          pillText: "#cbd5e1",
          cardFill: "#101522",
          peerFill: "#0f1420",
          peerBorderIdle: "#1e293b",
          peerBorderLit: "#1e40af",
          peerDotIdle: "#334155",
          cardDivider: "#1e293b",
          textPrimary: "#f8fafc",
          textSecondary: "#cbd5e1",
          textMuted: "#94a3b8",
          textFaint: "#64748b",
          backdropArc: "#1e293b",
          worldDot: "#334155",
          leaderLine: "#334155",
          natLine: "#334155",
          meshIdle: "#475569",
          overflowFill: "#0f172a",
          overflowStroke: "#1e3a5f",
          overflowText: "#7dd3fc",
          telemFill: "#101420",
          telemStroke: "#2e2348",
          directPillFill: "#090c12",
          directPillIdleStroke: "#1e293b",
          directPillIdleText: "#94a3b8",
          directPillOkStroke: "#15803d",
          directPillOkText: "#6ee7b7",
          directPillWarnStroke: "#d97706",
          directPillWarnText: "#fde68a",
          cyan: "#38bdf8",
          cyanAlt: "#60a5fa",
          green: "#34d399",
          amber: "#fbbf24",
          red: "#f87171",
          violet: "#a78bfa",
          borderDefault: "#243045",
          borderActive: "#1d4ed8",
          borderSelected: "#38bdf8",
          borderDown: "#7f1d1d",
          borderWarn: "#78350f",
          pinCore: "#090c12",
        }
      : {
          stageBg: "#f8fafc",
          dotGrid: "rgba(15, 23, 42, 0.08)",
          headerText: "#64748b",
          pillFill: "#ffffff",
          pillStroke: "#e2e8f0",
          pillText: "#334155",
          cardFill: "#ffffff",
          peerFill: "#ffffff",
          peerBorderIdle: "#e2e8f0",
          peerBorderLit: "#0284c7",
          peerDotIdle: "#cbd5e1",
          cardDivider: "#f1f5f9",
          textPrimary: "#0f172a",
          textSecondary: "#334155",
          textMuted: "#64748b",
          textFaint: "#94a3b8",
          backdropArc: "#e2e8f0",
          worldDot: "#cbd5e1",
          leaderLine: "#cbd5e1",
          natLine: "#cbd5e1",
          meshIdle: "#94a3b8",
          overflowFill: "#f0f9ff",
          overflowStroke: "#bae6fd",
          overflowText: "#0369a1",
          telemFill: "#ffffff",
          telemStroke: "#ddd6fe",
          directPillFill: "#ffffff",
          directPillIdleStroke: "#e2e8f0",
          directPillIdleText: "#64748b",
          directPillOkStroke: "#10b981",
          directPillOkText: "#047857",
          directPillWarnStroke: "#f59e0b",
          directPillWarnText: "#b45309",
          cyan: "#0284c7",
          cyanAlt: "#0ea5e9",
          green: "#059669",
          amber: "#d97706",
          red: "#dc2626",
          violet: "#7c3aed",
          borderDefault: "#e2e8f0",
          borderActive: "#0284c7",
          borderSelected: "#0284c7",
          borderDown: "#fca5a5",
          borderWarn: "#fcd34d",
          pinCore: "#ffffff",
        },
  );

  const nodeStatusColor = (status: NodeSnapshot["status"] | undefined) => {
    const p = pal();
    if (status === "operational") return p.green;
    if (status === "degraded" || status === "quota_paused") return p.amber;
    return p.red;
  };

  const nodeStatusBorder = (
    status: NodeSnapshot["status"] | undefined,
    selected: boolean,
    active: boolean,
  ) => {
    const p = pal();
    if (selected) return p.borderSelected;
    if (status === "unreachable") return p.borderDown;
    if (status === "degraded" || status === "quota_paused") return p.borderWarn;
    return active ? p.borderActive : p.borderDefault;
  };

  const usNode = createMemo(
    () =>
      props.data.nodes.find((n) => n.region === "us-west-2") ??
      props.data.nodes[0],
  );
  const euNode = createMemo(
    () =>
      props.data.nodes.find((n) => n.region === "eu-central-1") ??
      props.data.nodes[1],
  );

  const usActive = () => (usNode()?.relay.active_clients ?? 0) > 0;
  const euActive = () => (euNode()?.relay.active_clients ?? 0) > 0;
  const usOk = () => usNode()?.status === "operational";
  const euOk = () => euNode()?.status === "operational";
  const usBps = () => latestThroughputBps(usNode());
  const euBps = () => latestThroughputBps(euNode());
  const usPeerCount = () => usNode()?.relay.active_clients ?? 0;
  const euPeerCount = () => euNode()?.relay.active_clients ?? 0;

  const qadOkPct = () => {
    const qadTotal = props.data.totals.qad_incoming_total;
    return qadTotal > 0
      ? (
          ((qadTotal - props.data.totals.qad_error_total) / qadTotal) *
          100
        ).toFixed(1)
      : "100.0";
  };

  const mapNodes = createMemo(() =>
    props.data.nodes.map((node) => {
      const coord = REGION_COORDS[node.region] ?? {
        lat: 20,
        lon: 0,
        shortName: node.label,
      };
      const pt = projectLatLon(coord.lat, coord.lon);
      return { node, coord, x: pt.x, y: pt.y };
    }),
  );

  const mapArcPath = createMemo(() => {
    const list = mapNodes();
    if (list.length < 2) return "";
    const a = list[0];
    const b = list[1];
    const midX = (a.x + b.x) / 2;
    const midY = Math.min(a.y, b.y) - 52;
    return `M ${a.x} ${a.y} Q ${midX.toFixed(1)} ${midY.toFixed(1)}, ${b.x} ${b.y}`;
  });

  const animState = {
    mode: "live" as VizMode,
    phase: 0,
    dark: true,
    usOk: false,
    euOk: false,
    usActive: false,
    euActive: false,
    usClients: 0,
    euClients: 0,
    usBps: 0,
    euBps: 0,
    regionFilter: "all",
  };

  createEffect(() => {
    animState.mode = mode();
    animState.phase = phase();
    animState.dark = isDark();
    animState.usOk = usOk();
    animState.euOk = euOk();
    animState.usActive = usActive();
    animState.euActive = euActive();
    animState.usClients = usPeerCount();
    animState.euClients = euPeerCount();
    animState.usBps = usBps();
    animState.euBps = euBps();
    animState.regionFilter = props.regionFilter;
  });

  onMount(() => {
    const svg = svgRef;
    const layer = packetLayerRef;
    if (!svg || !layer) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reducedMotion) {
      autoCycle = false;
      return;
    }

    const svgNS = "http://www.w3.org/2000/svg";
    const getPath = (id: string) =>
      svg.querySelector(`#${id}`) as SVGPathElement | null;

    const POOL_SIZE = 22;
    const dots: SVGCircleElement[] = [];
    while (layer.firstChild) layer.removeChild(layer.firstChild);
    for (let i = 0; i < POOL_SIZE; i++) {
      const c = document.createElementNS(svgNS, "circle");
      c.setAttribute("r", "3.2");
      c.setAttribute("opacity", "0");
      layer.appendChild(c);
      dots.push(c);
    }

    const place = (
      idx: number,
      path: SVGPathElement | null,
      t: number,
      color: string,
      filter: string,
      radius = 3.2,
      opacity = 1,
    ) => {
      if (!path || idx >= dots.length) return;
      const len = path.getTotalLength();
      if (len <= 0) return;
      const clamped = ((t % 1) + 1) % 1;
      const pt = path.getPointAtLength(clamped * len);
      const el = dots[idx];
      el.setAttribute("cx", pt.x.toFixed(1));
      el.setAttribute("cy", pt.y.toFixed(1));
      el.setAttribute("r", String(radius));
      el.setAttribute("fill", color);
      if (animState.dark) el.setAttribute("filter", filter);
      else el.removeAttribute("filter");
      el.setAttribute("opacity", opacity.toFixed(2));
    };

    phaseStart = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const st = animState;
      const cCyan = st.dark ? "#38bdf8" : "#0284c7";
      const cCyanAlt = st.dark ? "#60a5fa" : "#0ea5e9";
      const cGreen = st.dark ? "#34d399" : "#059669";
      const cAmber = st.dark ? "#fbbf24" : "#d97706";
      const cViolet = st.dark ? "#a78bfa" : "#7c3aed";
      const cMesh = st.dark ? "#94a3b8" : "#64748b";

      if (st.mode === "lifecycle" && autoCycle) {
        const curDur = LIFECYCLE_PHASES[st.phase]?.duration ?? 4200;
        if (now - phaseStart > curDur) {
          phaseStart = now;
          const next = (st.phase + 1) % LIFECYCLE_PHASES.length;
          animState.phase = next;
          setPhase(next);
        }
      }

      const sec = now / 1000;
      const pulsePhase = (sec * 0.55) % 1;
      const pulseR = (4 + pulsePhase * 9).toFixed(1);
      const pulseOp = ((1 - pulsePhase) * 0.55).toFixed(2);

      for (const d of dots) d.setAttribute("opacity", "0");
      let cursor = 0;

      if (st.mode === "map") {
        const mHalo0 = svg.querySelector("#mapHalo0") as SVGCircleElement | null;
        const mHalo1 = svg.querySelector("#mapHalo1") as SVGCircleElement | null;
        const mapPulseR = (5 + pulsePhase * 16).toFixed(1);
        if (mHalo0) {
          mHalo0.setAttribute("r", st.usOk ? mapPulseR : "5");
          mHalo0.setAttribute("opacity", st.usOk ? pulseOp : "0");
        }
        if (mHalo1) {
          mHalo1.setAttribute("r", st.euOk ? mapPulseR : "5");
          mHalo1.setAttribute("opacity", st.euOk ? pulseOp : "0");
        }

        const pArc = getPath("pMapArc");
        if (pArc && st.usOk && st.euOk) {
          place(cursor++, pArc, sec * 0.28, cCyan, "url(#glowCyan)", 3.4, 0.95);
          place(
            cursor++,
            pArc,
            1 - ((sec * 0.24 + 0.5) % 1),
            cGreen,
            "url(#glowGreen)",
            3.2,
            0.9,
          );
        }

        const pFeedUs = getPath("pMapFeedUs");
        const pFeedEu = getPath("pMapFeedEu");
        if (pFeedUs && st.usOk) {
          place(
            cursor++,
            pFeedUs,
            sec * 0.34,
            cCyan,
            "url(#glowCyan)",
            st.usActive ? 3.1 : 2.3,
            st.usActive ? 0.9 : 0.4,
          );
        }
        if (pFeedEu && st.euOk) {
          place(
            cursor++,
            pFeedEu,
            sec * 0.32 + 0.35,
            cCyan,
            "url(#glowCyan)",
            st.euActive ? 3.1 : 2.3,
            st.euActive ? 0.9 : 0.4,
          );
        }

        rafId = requestAnimationFrame(tick);
        return;
      }

      const haloUs = svg.querySelector("#haloUs") as SVGCircleElement | null;
      const haloEu = svg.querySelector("#haloEu") as SVGCircleElement | null;
      if (haloUs) {
        haloUs.setAttribute("r", st.usOk ? pulseR : "4");
        haloUs.setAttribute("opacity", st.usOk ? pulseOp : "0");
      }
      if (haloEu) {
        haloEu.setAttribute("r", st.euOk ? pulseR : "4");
        haloEu.setAttribute("opacity", st.euOk ? pulseOp : "0");
      }

      const usPeers = [getPath("pUs0"), getPath("pUs1"), getPath("pUs2")];
      const euPeers = [getPath("pEu0"), getPath("pEu1"), getPath("pEu2")];
      const pMesh = getPath("pMesh");
      const pDirect = getPath("pDirect");
      const pPunchL = getPath("pPunchL");
      const pPunchR = getPath("pPunchR");
      const pTelemUs = getPath("pTelemUs");
      const pTelemEu = getPath("pTelemEu");

      if (st.mode === "live") {
        const usDim =
          st.regionFilter !== "all" && st.regionFilter !== "us-west-2";
        const euDim =
          st.regionFilter !== "all" && st.regionFilter !== "eu-central-1";

        const usSpeed =
          0.26 + Math.min(Math.log10(st.usBps + 10) * 0.07, 0.34);
        const euSpeed =
          0.26 + Math.min(Math.log10(st.euBps + 10) * 0.07, 0.34);

        if (st.usOk && !usDim) {
          const litPeers = st.usActive
            ? Math.min(Math.max(st.usClients, 1), 3)
            : 1;
          for (let i = 0; i < litPeers; i++) {
            const op = st.usActive ? 0.95 : 0.4;
            const offset = i * 0.31;
            place(
              cursor++,
              usPeers[i],
              sec * usSpeed + offset,
              cCyan,
              "url(#glowCyan)",
              st.usActive ? 3.3 : 2.5,
              op,
            );
            if (st.usActive && i < 2) {
              place(
                cursor++,
                usPeers[i],
                1 - ((sec * usSpeed * 0.9 + offset + 0.45) % 1),
                cCyanAlt,
                "url(#glowCyan)",
                2.8,
                0.85,
              );
            }
          }
        }

        if (st.euOk && !euDim) {
          const litPeers = st.euActive
            ? Math.min(Math.max(st.euClients, 1), 3)
            : 1;
          for (let i = 0; i < litPeers; i++) {
            const op = st.euActive ? 0.95 : 0.36;
            const offset = i * 0.33 + 0.17;
            place(
              cursor++,
              euPeers[i],
              sec * euSpeed + offset,
              cCyan,
              "url(#glowCyan)",
              st.euActive ? 3.3 : 2.4,
              op,
            );
            if (st.euActive && i < 2) {
              place(
                cursor++,
                euPeers[i],
                1 - ((sec * euSpeed * 0.9 + offset + 0.5) % 1),
                cCyanAlt,
                "url(#glowCyan)",
                2.8,
                0.85,
              );
            }
          }
        }

        if (st.usOk && st.euOk && st.regionFilter === "all") {
          place(cursor++, pMesh, sec * 0.22, cMesh, "url(#glowCyan)", 2.5, 0.65);
        }

        if ((st.usActive || st.euActive) && st.regionFilter === "all") {
          place(cursor++, pDirect, sec * 0.28, cGreen, "url(#glowGreen)", 3.1, 0.9);
          place(
            cursor++,
            pDirect,
            1 - ((sec * 0.28 + 0.5) % 1),
            cGreen,
            "url(#glowGreen)",
            3.1,
            0.9,
          );
        }

        if (st.usOk && !usDim) {
          const tPulse = (sec * 0.24) % 1;
          if (tPulse < 0.72) {
            place(cursor++, pTelemUs, tPulse / 0.72, cViolet, "url(#glowViolet)", 2.7, 0.85);
          }
        }
        if (st.euOk && !euDim) {
          const tPulse = (sec * 0.24 + 0.5) % 1;
          if (tPulse < 0.72) {
            place(cursor++, pTelemEu, tPulse / 0.72, cViolet, "url(#glowViolet)", 2.7, 0.85);
          }
        }
      } else {
        const p = st.phase;
        if (p === 0 || p === 1) {
          const s = p === 0 ? 0.42 : 0.36;
          for (let k = 0; k < 2; k++) {
            const u = (sec * s + k * 0.5) % 1;
            if (u < 0.36) {
              place(cursor++, usPeers[2], u / 0.36, cCyan, "url(#glowCyan)", 3.6, 0.98);
            } else if (u < 0.64) {
              place(cursor++, pMesh, (u - 0.36) / 0.28, cCyan, "url(#glowCyan)", 3.6, 0.98);
            } else {
              place(
                cursor++,
                euPeers[2],
                1 - (u - 0.64) / 0.36,
                cCyan,
                "url(#glowCyan)",
                3.6,
                0.98,
              );
            }
          }
        }
        if (p === 1) {
          place(cursor++, pPunchL, (sec * 0.85) % 1, cAmber, "url(#glowAmber)", 3.6, 0.98);
          place(cursor++, pPunchR, (sec * 0.85) % 1, cAmber, "url(#glowAmber)", 3.6, 0.98);
        }
        if (p === 2) {
          place(cursor++, pDirect, (sec * 0.55) % 1, cGreen, "url(#glowGreen)", 3.8, 1);
          place(cursor++, pDirect, (sec * 0.55 + 0.5) % 1, cGreen, "url(#glowGreen)", 3.8, 1);
          place(cursor++, pDirect, 1 - ((sec * 0.55 + 0.25) % 1), cGreen, "url(#glowGreen)", 3.8, 1);
          place(cursor++, pDirect, 1 - ((sec * 0.55 + 0.75) % 1), cGreen, "url(#glowGreen)", 3.8, 1);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    onCleanup(() => cancelAnimationFrame(rafId));
  });

  const handleNodeClick = (region: string) => {
    props.onSelectRegion(props.regionFilter === region ? "all" : region);
  };

  const usSelected = () => props.regionFilter === "us-west-2";
  const euSelected = () => props.regionFilter === "eu-central-1";
  const usDimmed = () => props.regionFilter !== "all" && !usSelected();
  const euDimmed = () => props.regionFilter !== "all" && !euSelected();

  const isLifecycle = () => mode() === "lifecycle";
  const isMap = () => mode() === "map";
  const currentPhase = () => LIFECYCLE_PHASES[phase()] ?? LIFECYCLE_PHASES[0];

  const badgeText = () =>
    isLifecycle()
      ? currentPhase().badge
      : props.data.overall_status === "operational"
        ? `LIVE · ${props.data.totals.nodes_online}/${props.data.totals.nodes_total} RELAYS UP`
        : props.data.overall_status === "degraded"
          ? "CLUSTER DEGRADED"
          : "CLUSTER OFFLINE";

  const badgeColor = () =>
    isLifecycle()
      ? isDark()
        ? currentPhase().darkColor
        : currentPhase().lightColor
      : props.data.overall_status === "operational"
        ? pal().green
        : props.data.overall_status === "degraded"
          ? pal().amber
          : pal().red;

  const directHighlighted = () =>
    isLifecycle() ? phase() === 2 : usActive() || euActive();
  const punching = () => isLifecycle() && phase() === 1;
  const relayHighlighted = () => !isLifecycle() || phase() === 0 || phase() === 1;

  return (
    <Card class="overflow-hidden p-0">
      {/* Adaptive Light / Dark Technical Blueprint Stage */}
      <div
        class="relative border-b border-[var(--border-hairline)] px-3 py-3 transition-colors sm:px-5 sm:py-4"
        style={{
          "background-color": pal().stageBg,
          "background-image": `radial-gradient(${pal().dotGrid} 1px, transparent 1px)`,
          "background-size": "20px 20px",
        }}
      >
        <svg
          ref={svgRef}
          viewBox="0 0 960 338"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Live animated topology of Atlify dual-region Iroh relay cluster"
          class="block h-auto w-full select-none"
        >
          <defs>
            <filter id="glowCyan" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3.2" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="glowGreen" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3.4" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="glowAmber" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="glowViolet" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2.8" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <radialGradient id="ambientUs" cx="50%" cy="50%" r="50%">
              <stop
                offset="0%"
                stop-color={nodeStatusColor(usNode()?.status)}
                stop-opacity={isDark() ? (usOk() ? 0.16 : 0.08) : usOk() ? 0.1 : 0.06}
              />
              <stop offset="100%" stop-color={pal().stageBg} stop-opacity="0" />
            </radialGradient>
            <radialGradient id="ambientEu" cx="50%" cy="50%" r="50%">
              <stop
                offset="0%"
                stop-color={nodeStatusColor(euNode()?.status)}
                stop-opacity={isDark() ? (euOk() ? 0.14 : 0.08) : euOk() ? 0.09 : 0.06}
              />
              <stop offset="100%" stop-color={pal().stageBg} stop-opacity="0" />
            </radialGradient>
          </defs>

          <text
            x="18"
            y="24"
            fill={pal().headerText}
            font-family="Geist Mono, ui-monospace, monospace"
            font-size="10.5"
            letter-spacing="0.08em"
          >
            {isMap()
              ? "GLOBAL RELAY NETWORK · AWS LIGHTSAIL · DUAL-REGION"
              : "IROH 1.7 · DUAL-REGION RELAY TOPOLOGY · TLS 1.3"}
          </text>

          <g transform="translate(744, 8)">
            <rect
              width="198"
              height="24"
              rx="12"
              fill={pal().pillFill}
              stroke={pal().pillStroke}
              stroke-width="1"
            />
            <circle cx="15" cy="12" r="3.5" fill={badgeColor()} />
            <text
              x="27"
              y="15.5"
              fill={pal().pillText}
              font-family="Geist Mono, ui-monospace, monospace"
              font-size="10.5"
            >
              {badgeText()}
            </text>
          </g>

          <Show
            when={isMap()}
            fallback={
              <g>
                <g stroke={pal().backdropArc} stroke-width="0.75" fill="none" opacity={isDark() ? 0.45 : 0.9}>
                  <path d="M 80 310 Q 480 24 880 310" stroke-dasharray="3 6" />
                  <path d="M 180 316 Q 480 120 780 316" stroke-dasharray="2 7" />
                </g>

                <circle cx="322" cy="126" r="118" fill="url(#ambientUs)" opacity={usDimmed() ? 0.2 : 1} />
                <circle cx="638" cy="126" r="118" fill="url(#ambientEu)" opacity={euDimmed() ? 0.2 : 1} />

                {/* US West peer -> relay curves */}
                <g opacity={usDimmed() ? 0.14 : 1}>
                  <path
                    id="pUs0"
                    d="M 146 77 C 178 77, 188 104, 218 108"
                    fill="none"
                    stroke={usOk() ? pal().cyan : pal().red}
                    stroke-width={usActive() && relayHighlighted() ? 1.8 : 1.1}
                    stroke-opacity={usActive() && relayHighlighted() ? 0.65 : 0.28}
                    stroke-dasharray={usActive() ? undefined : "3 5"}
                  />
                  <path
                    id="pUs1"
                    d="M 134 131 C 168 131, 184 126, 218 126"
                    fill="none"
                    stroke={usOk() ? pal().cyan : pal().red}
                    stroke-width={usActive() && relayHighlighted() ? 1.9 : 1.1}
                    stroke-opacity={usActive() && relayHighlighted() ? 0.7 : 0.28}
                    stroke-dasharray={usActive() ? undefined : "3 5"}
                  />
                  <path
                    id="pUs2"
                    d="M 146 182 C 178 182, 188 148, 218 144"
                    fill="none"
                    stroke={usOk() ? pal().cyan : pal().red}
                    stroke-width={(usPeerCount() >= 3 || isLifecycle()) && relayHighlighted() ? 2.1 : 1.1}
                    stroke-opacity={(usPeerCount() >= 3 || isLifecycle()) && relayHighlighted() ? 0.8 : 0.28}
                    stroke-dasharray={usPeerCount() >= 3 || isLifecycle() ? undefined : "3 5"}
                  />
                </g>

                {/* EU Central peer -> relay curves */}
                <g opacity={euDimmed() ? 0.14 : 1}>
                  <path
                    id="pEu0"
                    d="M 814 77 C 782 77, 772 104, 742 108"
                    fill="none"
                    stroke={euOk() ? pal().cyan : pal().red}
                    stroke-width={euActive() && relayHighlighted() ? 1.8 : 1.1}
                    stroke-opacity={euActive() && relayHighlighted() ? 0.65 : 0.28}
                    stroke-dasharray={euActive() ? undefined : "3 5"}
                  />
                  <path
                    id="pEu1"
                    d="M 826 131 C 792 131, 776 126, 742 126"
                    fill="none"
                    stroke={euOk() ? pal().cyan : pal().red}
                    stroke-width={euActive() && relayHighlighted() ? 1.9 : 1.1}
                    stroke-opacity={euActive() && relayHighlighted() ? 0.7 : 0.28}
                    stroke-dasharray={euActive() ? undefined : "3 5"}
                  />
                  <path
                    id="pEu2"
                    d="M 814 182 C 782 182, 772 148, 742 144"
                    fill="none"
                    stroke={euOk() ? pal().cyan : pal().red}
                    stroke-width={(euPeerCount() >= 3 || isLifecycle()) && relayHighlighted() ? 2.1 : 1.1}
                    stroke-opacity={(euPeerCount() >= 3 || isLifecycle()) && relayHighlighted() ? 0.8 : 0.28}
                    stroke-dasharray={euPeerCount() >= 3 || isLifecycle() ? undefined : "3 5"}
                  />
                </g>

                {/* Inter-region MESH */}
                <path
                  id="pMesh"
                  d="M 426 126 Q 480 98, 534 126"
                  fill="none"
                  stroke={isLifecycle() && relayHighlighted() ? pal().cyan : pal().meshIdle}
                  stroke-width={isLifecycle() && relayHighlighted() ? 1.8 : 1.25}
                  stroke-dasharray="4 4"
                  stroke-opacity={
                    props.regionFilter === "all"
                      ? isLifecycle() && relayHighlighted()
                        ? 0.85
                        : 0.65
                      : 0.15
                  }
                />
                <text
                  x="480"
                  y="99"
                  text-anchor="middle"
                  fill={pal().textFaint}
                  font-family="Geist Mono, ui-monospace, monospace"
                  font-size="9"
                  letter-spacing="0.08em"
                  opacity={props.regionFilter === "all" ? 0.9 : 0.25}
                >
                  MESH
                </text>

                {/* Direct P2P / QAD tunnel */}
                <path
                  id="pDirect"
                  d="M 146 193 C 168 193, 168 244, 192 244 L 768 244 C 792 244, 792 193, 814 193"
                  fill="none"
                  stroke={pal().green}
                  stroke-width={directHighlighted() ? 2.1 : 1.3}
                  stroke-opacity={
                    props.regionFilter === "all"
                      ? directHighlighted()
                        ? isLifecycle()
                          ? 0.88
                          : 0.52
                        : 0.2
                      : 0.1
                  }
                />

                {/* NAT hole-punching probes */}
                <path
                  id="pPunchL"
                  d="M 146 193 C 168 193, 168 244, 192 244 L 382 244"
                  fill="none"
                  stroke={pal().amber}
                  stroke-width="2"
                  stroke-dasharray="6 5"
                  stroke-opacity={punching() ? 0.92 : 0}
                />
                <path
                  id="pPunchR"
                  d="M 814 193 C 792 193, 792 244, 768 244 L 578 244"
                  fill="none"
                  stroke={pal().amber}
                  stroke-width="2"
                  stroke-dasharray="6 5"
                  stroke-opacity={punching() ? 0.92 : 0}
                />

                <g opacity={props.regionFilter === "all" ? (directHighlighted() || punching() ? 0.95 : 0.4) : 0.15}>
                  <circle cx="146" cy="193" r="3" fill={punching() ? pal().amber : pal().green} />
                  <circle cx="814" cy="193" r="3" fill={punching() ? pal().amber : pal().green} />
                </g>

                {/* NAT markers */}
                <g stroke={pal().natLine} stroke-width="1.2" fill="none" opacity={props.regionFilter === "all" ? 0.85 : 0.25}>
                  <path d="M 192 222 L 192 266" stroke-dasharray="3 4" />
                  <text x="192" y="279" text-anchor="middle" fill={pal().textFaint} font-family="Geist Mono, ui-monospace, monospace" font-size="9">
                    NAT
                  </text>
                  <path d="M 768 222 L 768 266" stroke-dasharray="3 4" />
                  <text x="768" y="279" text-anchor="middle" fill={pal().textFaint} font-family="Geist Mono, ui-monospace, monospace" font-size="9">
                    NAT
                  </text>
                </g>

                {/* Telemetry push curves */}
                <path
                  id="pTelemUs"
                  d="M 322 174 C 322 232, 360 296, 386 303"
                  fill="none"
                  stroke={pal().violet}
                  stroke-width="1.2"
                  stroke-dasharray="2 5"
                  stroke-opacity={usDimmed() || isLifecycle() ? 0.12 : 0.55}
                />
                <path
                  id="pTelemEu"
                  d="M 638 174 C 638 232, 600 296, 574 303"
                  fill="none"
                  stroke={pal().violet}
                  stroke-width="1.2"
                  stroke-dasharray="2 5"
                  stroke-opacity={euDimmed() || isLifecycle() ? 0.12 : 0.55}
                />

                {/* Left Peers */}
                <g opacity={usDimmed() ? 0.25 : 1}>
                  <For each={LEFT_PEERS}>
                    {(peer, idx) => {
                      const lit = () =>
                        (isLifecycle() && idx() === 2) ||
                        (!isLifecycle() && usPeerCount() > idx());
                      return (
                        <g transform={`translate(${peer.x}, ${peer.y})`}>
                          <rect
                            width="116"
                            height="38"
                            rx="9"
                            fill={pal().peerFill}
                            stroke={lit() ? pal().peerBorderLit : pal().peerBorderIdle}
                            stroke-width={lit() ? "1.3" : "1"}
                          />
                          <circle cx="14" cy="19" r="3" fill={lit() ? pal().cyan : pal().peerDotIdle} />
                          <text x="24" y="16.5" fill={lit() ? pal().textPrimary : pal().textMuted} font-family="Geist Mono, ui-monospace, monospace" font-size="10" font-weight="600">
                            {peer.label}
                          </text>
                          <text x="24" y="29.5" fill={lit() ? pal().textMuted : pal().textFaint} font-family="Geist Mono, ui-monospace, monospace" font-size="9">
                            {lit() ? peer.sub : "Standby"}
                          </text>
                        </g>
                      );
                    }}
                  </For>
                  <Show when={!isLifecycle() && usPeerCount() > 3}>
                    <g transform="translate(46, 212)">
                      <rect width="84" height="20" rx="10" fill={pal().overflowFill} stroke={pal().overflowStroke} stroke-width="1" />
                      <text x="42" y="13" text-anchor="middle" fill={pal().overflowText} font-family="Geist Mono, ui-monospace, monospace" font-size="9.5">
                        +{usPeerCount() - 3} endpoints
                      </text>
                    </g>
                  </Show>
                </g>

                {/* Right Peers */}
                <g opacity={euDimmed() ? 0.25 : 1}>
                  <For each={RIGHT_PEERS}>
                    {(peer, idx) => {
                      const lit = () =>
                        (isLifecycle() && idx() === 2) ||
                        (!isLifecycle() && euPeerCount() > idx());
                      return (
                        <g transform={`translate(${peer.x}, ${peer.y})`}>
                          <rect
                            width="116"
                            height="38"
                            rx="9"
                            fill={pal().peerFill}
                            stroke={lit() ? pal().peerBorderLit : pal().peerBorderIdle}
                            stroke-width={lit() ? "1.3" : "1"}
                          />
                          <circle cx="14" cy="19" r="3" fill={lit() ? pal().cyan : pal().peerDotIdle} />
                          <text x="24" y="16.5" fill={lit() ? pal().textPrimary : pal().textMuted} font-family="Geist Mono, ui-monospace, monospace" font-size="10" font-weight="600">
                            {peer.label}
                          </text>
                          <text x="24" y="29.5" fill={lit() ? pal().textMuted : pal().textFaint} font-family="Geist Mono, ui-monospace, monospace" font-size="9">
                            {lit() ? peer.sub : "Standby"}
                          </text>
                        </g>
                      );
                    }}
                  </For>
                  <Show when={!isLifecycle() && euPeerCount() > 3}>
                    <g transform="translate(830, 212)">
                      <rect width="84" height="20" rx="10" fill={pal().overflowFill} stroke={pal().overflowStroke} stroke-width="1" />
                      <text x="42" y="13" text-anchor="middle" fill={pal().overflowText} font-family="Geist Mono, ui-monospace, monospace" font-size="9.5">
                        +{euPeerCount() - 3} endpoints
                      </text>
                    </g>
                  </Show>
                </g>

                {/* US West Relay Card */}
                <g
                  transform="translate(218, 78)"
                  opacity={usDimmed() ? 0.35 : 1}
                  class="cursor-pointer"
                  onClick={() => handleNodeClick("us-west-2")}
                >
                  <rect
                    width="208"
                    height="96"
                    rx="12"
                    fill={pal().cardFill}
                    stroke={nodeStatusBorder(usNode()?.status, usSelected(), usActive() && relayHighlighted())}
                    stroke-width={usSelected() ? "1.8" : "1.3"}
                  />
                  <circle id="haloUs" cx="18" cy="22" r="4" fill="none" stroke={nodeStatusColor(usNode()?.status)} stroke-width="1.2" opacity="0" />
                  <circle cx="18" cy="22" r="4" fill={nodeStatusColor(usNode()?.status)} />
                  <text x="30" y="25.5" fill={pal().textPrimary} font-family="Geist Mono, ui-monospace, monospace" font-size="11.5" font-weight="600">
                    relay-us-west
                  </text>
                  <text x="194" y="25" text-anchor="end" fill={nodeStatusColor(usNode()?.status)} font-family="Geist Mono, ui-monospace, monospace" font-size="9" letter-spacing="0.04em">
                    {usOk() ? "UP" : usNode()?.status === "unreachable" ? "DOWN" : "WARN"}
                  </text>
                  <text x="16" y="44" fill={pal().textMuted} font-family="Geist Mono, ui-monospace, monospace" font-size="10">
                    Oregon · us-west-2
                  </text>
                  <line x1="14" y1="57" x2="194" y2="57" stroke={pal().cardDivider} stroke-width="1" />
                  <text x="16" y="74" fill={pal().textSecondary} font-family="Geist Mono, ui-monospace, monospace" font-size="10.5">
                    {usPeerCount()} active · {formatBps(usBps())}
                  </text>
                  <text x="16" y="88" fill={pal().textFaint} font-family="Geist Mono, ui-monospace, monospace" font-size="9.5">
                    RAM {usNode()?.host.relay_rss_mb.toFixed(1) ?? "0.0"} MB ·{" "}
                    {usNode()?.probe_ms != null ? `${usNode()!.probe_ms} ms` : "-"} · TLS{" "}
                    {usNode()?.tls.days_left ?? "-"}d
                  </text>
                </g>

                {/* EU Central Relay Card */}
                <g
                  transform="translate(534, 78)"
                  opacity={euDimmed() ? 0.35 : 1}
                  class="cursor-pointer"
                  onClick={() => handleNodeClick("eu-central-1")}
                >
                  <rect
                    width="208"
                    height="96"
                    rx="12"
                    fill={pal().cardFill}
                    stroke={nodeStatusBorder(euNode()?.status, euSelected(), euActive() && relayHighlighted())}
                    stroke-width={euSelected() ? "1.8" : "1.3"}
                  />
                  <circle id="haloEu" cx="18" cy="22" r="4" fill="none" stroke={nodeStatusColor(euNode()?.status)} stroke-width="1.2" opacity="0" />
                  <circle cx="18" cy="22" r="4" fill={nodeStatusColor(euNode()?.status)} />
                  <text x="30" y="25.5" fill={pal().textPrimary} font-family="Geist Mono, ui-monospace, monospace" font-size="11.5" font-weight="600">
                    relay-eu-central
                  </text>
                  <text x="194" y="25" text-anchor="end" fill={nodeStatusColor(euNode()?.status)} font-family="Geist Mono, ui-monospace, monospace" font-size="9" letter-spacing="0.04em">
                    {euOk() ? "UP" : euNode()?.status === "unreachable" ? "DOWN" : "WARN"}
                  </text>
                  <text x="16" y="44" fill={pal().textMuted} font-family="Geist Mono, ui-monospace, monospace" font-size="10">
                    Frankfurt · eu-central-1
                  </text>
                  <line x1="14" y1="57" x2="194" y2="57" stroke={pal().cardDivider} stroke-width="1" />
                  <text x="16" y="74" fill={pal().textSecondary} font-family="Geist Mono, ui-monospace, monospace" font-size="10.5">
                    {euPeerCount()} active · {formatBps(euBps())}
                  </text>
                  <text x="16" y="88" fill={pal().textFaint} font-family="Geist Mono, ui-monospace, monospace" font-size="9.5">
                    RAM {euNode()?.host.relay_rss_mb.toFixed(1) ?? "0.0"} MB ·{" "}
                    {euNode()?.probe_ms != null ? `${euNode()!.probe_ms} ms` : "-"} · TLS{" "}
                    {euNode()?.tls.days_left ?? "-"}d
                  </text>
                </g>

                {/* Outbound HTTPS Telemetry Collector Pill */}
                <g transform="translate(386, 286)" opacity={isLifecycle() ? 0.35 : 0.95}>
                  <rect width="188" height="34" rx="10" fill={pal().telemFill} stroke={pal().telemStroke} stroke-width="1.1" />
                  <circle cx="15" cy="17" r="3" fill={pal().violet} />
                  <text x="26" y="14.5" fill={pal().textPrimary} font-family="Geist Mono, ui-monospace, monospace" font-size="9.5" font-weight="600">
                    atlify.com/status
                  </text>
                  <text x="26" y="26.5" fill={pal().textMuted} font-family="Geist Mono, ui-monospace, monospace" font-size="8.8">
                    HTTPS push · 0 inbound ports
                  </text>
                </g>
              </g>
            }
          >
            {/* === DOTTED WORLD MAP VIEW === */}
            <g>
              <g stroke={pal().backdropArc} stroke-width="0.6" stroke-dasharray="2 6" opacity={isDark() ? 0.45 : 0.9}>
                <line x1="36" y1="195" x2="924" y2="195" />
                <line x1="36" y1="104" x2="924" y2="104" />
                <line x1="36" y1="276" x2="924" y2="276" />
                <line x1="467" y1="42" x2="467" y2="308" />
              </g>

              <g fill={pal().worldDot} opacity={isDark() ? 0.62 : 0.9}>
                <For each={WORLD_DOTS}>
                  {([x, y]) => <circle cx={x} cy={y} r="2.1" />}
                </For>
              </g>

              <For each={mapNodes()}>
                {(m, idx) => (
                  <circle
                    cx={m.x}
                    cy={m.y}
                    r="64"
                    fill={idx() === 0 ? "url(#ambientUs)" : "url(#ambientEu)"}
                  />
                )}
              </For>

              <Show when={mapNodes()[0]}>
                {(first) => (
                  <path
                    id="pMapFeedUs"
                    d={`M 238 156 Q 214 114, ${first().x} ${first().y}`}
                    fill="none"
                    stroke={pal().cyan}
                    stroke-width="1.2"
                    stroke-dasharray="3 4"
                    stroke-opacity="0.5"
                  />
                )}
              </Show>
              <Show when={mapNodes()[1]}>
                {(second) => (
                  <path
                    id="pMapFeedEu"
                    d={`M 556 142 Q 528 106, ${second().x} ${second().y}`}
                    fill="none"
                    stroke={pal().cyan}
                    stroke-width="1.2"
                    stroke-dasharray="3 4"
                    stroke-opacity="0.5"
                  />
                )}
              </Show>

              <Show when={mapArcPath()}>
                <path
                  id="pMapArc"
                  d={mapArcPath()}
                  fill="none"
                  stroke={pal().cyan}
                  stroke-width="1.8"
                  stroke-dasharray="4 4"
                  stroke-opacity="0.72"
                />
              </Show>

              <For each={mapNodes()}>
                {(m, idx) => {
                  const ok = () => m.node.status === "operational";
                  const color = () => nodeStatusColor(m.node.status);
                  const selected = () => props.regionFilter === m.node.region;
                  const rtt = () => props.browserRtts?.[m.node.region];
                  const cardX = () => (idx() === 0 ? 52 : 536);
                  const cardY = () => (idx() === 0 ? 202 : 178);
                  return (
                    <g class="cursor-pointer" onClick={() => handleNodeClick(m.node.region)}>
                      <path
                        d={`M ${m.x} ${m.y} L ${idx() === 0 ? cardX() + 94 : cardX()} ${cardY() + 12}`}
                        fill="none"
                        stroke={pal().leaderLine}
                        stroke-width="1"
                        stroke-dasharray="2 3"
                      />
                      <circle id={`mapHalo${idx()}`} cx={m.x} cy={m.y} r="5" fill="none" stroke={color()} stroke-width="1.4" opacity="0" />
                      <circle cx={m.x} cy={m.y} r="5" fill={color()} filter={isDark() && ok() ? "url(#glowGreen)" : undefined} />
                      <circle cx={m.x} cy={m.y} r="2" fill={pal().pinCore} />

                      <g transform={`translate(${cardX()}, ${cardY()})`}>
                        <rect
                          width="196"
                          height="68"
                          rx="10"
                          fill={pal().cardFill}
                          fill-opacity="0.96"
                          stroke={selected() ? pal().borderSelected : pal().borderDefault}
                          stroke-width={selected() ? "1.6" : "1.1"}
                        />
                        <circle cx="14" cy="18" r="3.5" fill={color()} />
                        <text x="24" y="21.5" fill={pal().textPrimary} font-family="Geist Mono, ui-monospace, monospace" font-size="11" font-weight="600">
                          {m.coord.shortName} · {m.node.region}
                        </text>
                        <text x="14" y="39" fill={pal().textSecondary} font-family="Geist Mono, ui-monospace, monospace" font-size="10">
                          {m.node.relay.active_clients} active · {formatBps(latestThroughputBps(m.node))}
                        </text>
                        <text x="14" y="55" fill={pal().textMuted} font-family="Geist Mono, ui-monospace, monospace" font-size="9.5">
                          {typeof rtt() === "number"
                            ? `Your RTT: ${rtt()} ms · TLS ${m.node.tls.days_left ?? "-"}d`
                            : `Push ${m.node.probe_ms ?? "-"} ms · TLS ${m.node.tls.days_left ?? "-"}d`}
                        </text>
                      </g>
                    </g>
                  );
                }}
              </For>

              <text
                x="942"
                y="324"
                text-anchor="end"
                fill={pal().textFaint}
                font-family="Geist Mono, ui-monospace, monospace"
                font-size="9"
              >
                US-WEST (45.6°N 121.2°W) · EU-CENTRAL (50.1°N 8.7°E)
              </text>
            </g>
          </Show>

          {/* Animated Glowing Packet Layer */}
          <g ref={packetLayerRef} />

          {/* Direct QUIC / QAD center pill above packets */}
          <Show when={!isMap()}>
            <g opacity={props.regionFilter === "all" ? (directHighlighted() || punching() ? 1 : 0.78) : 0.25}>
              <rect
                x="384"
                y="232"
                width="192"
                height="24"
                rx="12"
                fill={pal().directPillFill}
                stroke={
                  punching()
                    ? pal().directPillWarnStroke
                    : directHighlighted()
                      ? pal().directPillOkStroke
                      : pal().directPillIdleStroke
                }
                stroke-width="1.1"
              />
              <text
                x="480"
                y="247.5"
                text-anchor="middle"
                fill={
                  punching()
                    ? pal().directPillWarnText
                    : directHighlighted()
                      ? pal().directPillOkText
                      : pal().directPillIdleText
                }
                font-family="Geist Mono, ui-monospace, monospace"
                font-size="10"
              >
                {punching()
                  ? "UDP 7842 · HOLE-PUNCHING"
                  : isLifecycle() && phase() === 2
                    ? "DIRECT P2P · QUIC UPGRADED"
                    : `DIRECT QUIC · QAD ${qadOkPct()}%`}
              </text>
            </g>
          </Show>
        </svg>
      </div>

      {/* Interactive Control & Legend Bar */}
      <div class="flex flex-col gap-3 bg-[var(--bg-canvas)] px-4 py-3 sm:px-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2">
            <Tabs
              value={mode()}
              onChange={(v) => {
                const next = v as VizMode;
                setMode(next);
                if (next === "lifecycle") {
                  autoCycle = true;
                  phaseStart = performance.now();
                }
              }}
            >
              <TabsList>
                <TabsTrigger value="live">Live Topology</TabsTrigger>
                <TabsTrigger value="map">World Map</TabsTrigger>
                <TabsTrigger value="lifecycle">How Iroh Upgrades</TabsTrigger>
              </TabsList>
            </Tabs>

            <Show when={isLifecycle()}>
              <div class="flex flex-wrap items-center gap-1.5">
                <For each={LIFECYCLE_PHASES}>
                  {(item) => (
                    <button
                      type="button"
                      onClick={() => {
                        autoCycle = false;
                        phaseStart = performance.now();
                        setPhase(item.id);
                      }}
                      class={`rounded-md border px-2 py-1 font-mono text-[11px] transition-colors ${
                        phase() === item.id
                          ? "border-[var(--fg-primary)] bg-[var(--fg-primary)] text-[var(--bg-canvas)]"
                          : "border-[var(--border-hairline)] text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg-primary)]"
                      }`}
                    >
                      {item.label}
                    </button>
                  )}
                </For>
              </div>
            </Show>
          </div>

          <div class="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-[var(--fg-muted)]">
            <span class="inline-flex items-center gap-1.5">
              <span class="h-2 w-2 rounded-full bg-sky-500 dark:bg-sky-400" />
              Relay TLS 1.3
            </span>
            <span class="inline-flex items-center gap-1.5">
              <span class="h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
              Direct QUIC / QAD
            </span>
            <Show when={!isMap()}>
              <span class="inline-flex items-center gap-1.5">
                <span class="h-2 w-2 rounded-full bg-violet-600 dark:bg-violet-400" />
                15s HTTPS Push
              </span>
            </Show>
          </div>
        </div>

        <p class="text-xs text-[var(--fg-muted)]">
          {isLifecycle()
            ? currentPhase().caption
            : isMap()
              ? "Dual-region AWS Lightsail footprint plotted at true coordinates. Click either region to filter telemetry."
              : props.regionFilter === "all"
                ? "Live flow scales with active endpoints and real-time throughput. Click either relay node above to filter the dashboard by region."
                : `Filtering view to ${props.regionFilter}. Click the node again to show all regions.`}
        </p>
      </div>
    </Card>
  );
}
