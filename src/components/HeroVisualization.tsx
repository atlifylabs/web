import { useIsDark } from "@atlify/ui";
import { onCleanup, onMount } from "solid-js";

interface Palette {
  dark: boolean;
  bg: string;
  ink: string;
  inkRgb: string;
  muted: string;
  mutedRgb: string;
  faceTop: string;
  faceLeft: string;
  faceRight: string;
  screenFill: string;
  lineSoft: string;
  lineStrong: string;
  accent: string;
  accentRgb: string;
}

function getPalette(dark: boolean): Palette {
  return dark
    ? {
        dark: true,
        bg: "#0a0a0c",
        ink: "#ededed",
        inkRgb: "237, 237, 237",
        muted: "#9a9aa2",
        mutedRgb: "154, 154, 162",
        faceTop: "#16161a",
        faceLeft: "#111114",
        faceRight: "#0d0d10",
        screenFill: "#09090b",
        lineSoft: "rgba(237, 237, 237, 0.08)",
        lineStrong: "rgba(237, 237, 237, 0.26)",
        accent: "#30a46c",
        accentRgb: "48, 164, 108",
      }
    : {
        dark: false,
        bg: "#fafafa",
        ink: "#111111",
        inkRgb: "17, 17, 17",
        muted: "#52525b",
        mutedRgb: "82, 82, 91",
        faceTop: "#ffffff",
        faceLeft: "#f1f1f4",
        faceRight: "#e6e6eb",
        screenFill: "#f8f8fa",
        lineSoft: "rgba(17, 17, 17, 0.08)",
        lineStrong: "rgba(17, 17, 17, 0.26)",
        accent: "#15803d",
        accentRgb: "21, 128, 61",
      };
}

type Pt = { x: number; y: number };

function drawHexMark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  p: Palette,
  lineWidth = 1.8,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 3;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = p.faceTop;
  ctx.fill();
  ctx.strokeStyle = p.ink;
  ctx.lineWidth = lineWidth;
  ctx.lineJoin = "round";
  ctx.stroke();

  // Inner open @ hex coil
  const ir = r * 0.52;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 3;
    const x = Math.cos(a) * ir;
    const y = Math.sin(a) * ir;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = p.ink;
  ctx.lineWidth = lineWidth * 0.82;
  ctx.lineCap = "round";
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, Math.max(2.2, r * 0.16), 0, Math.PI * 2);
  ctx.fillStyle = p.ink;
  ctx.fill();
  ctx.restore();
}

function drawPolygon(
  ctx: CanvasRenderingContext2D,
  pts: Pt[],
  fill?: string,
  stroke?: string,
  lineWidth = 1.25,
) {
  if (pts.length === 0) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = "round";
    ctx.stroke();
  }
}

export function HeroVisualization() {
  const isDark = useIsDark();
  let canvasRef!: HTMLCanvasElement;

  onMount(() => {
    const canvas = canvasRef;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pointer = { x: 0, y: 0, active: false };
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let rafId = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width >= 20 && rect.height >= 20) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const bw = Math.round(rect.width * dpr);
        const bh = Math.round(rect.height * dpr);
        if (canvas.width !== bw || canvas.height !== bh) {
          canvas.width = bw;
          canvas.height = bh;
        }
        const t = reducedMotion.matches ? 1.2 : (now - start) / 1000;
        const p = getPalette(isDark());

        ctx.save();
        ctx.scale(dpr, dpr);
        renderScene(ctx, rect.width, rect.height, t, pointer, p);
        ctx.restore();
      }
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    onCleanup(() => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    });
  });

  return (
    <div class="relative h-[380px] w-full overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] sm:h-[440px]">
      <canvas
        ref={canvasRef}
        aria-label="Interactive isometric visualization of Atlify devices syncing peer-to-peer over Iroh"
        class="block h-full w-full"
      />
      <div class="pointer-events-none absolute inset-x-4 bottom-3 flex items-center justify-between font-mono text-[10px] text-[var(--fg-muted)]">
        <span class="inline-flex items-center gap-1.5">
          <span class="h-1.5 w-1.5 rounded-full bg-[var(--accent-green)]" />
          <span>direct quic mesh</span>
        </span>
        <span>e2ee · zero central server</span>
      </div>
    </div>
  );
}

function renderScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  pointer: { x: number; y: number; active: boolean },
  p: Palette,
) {
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.5;
  const cy = h * 0.5;
  const unit = Math.min(w, h) * 0.086;

  // ------------------------------------------------------------------
  // LAYER 1: Hex Mesh Constellation background (Concept 01)
  // ------------------------------------------------------------------
  const spacing = Math.min(w, h) * 0.135;
  const hdx = spacing * Math.sqrt(3) * 0.5;
  const hdy = spacing * 0.75;
  const cols = Math.ceil(w / hdx) + 2;
  const rows = Math.ceil(h / hdy) + 2;
  const cOff = Math.floor(cols / 2);
  const rOff = Math.floor(rows / 2);
  const maxR = Math.hypot(w * 0.52, h * 0.52);

  const lattice: { x: number; y: number; fade: number }[] = [];
  for (let r = -rOff; r <= rOff; r++) {
    for (let q = -cOff; q <= cOff; q++) {
      const x = cx + q * hdx + (r % 2 !== 0 ? hdx * 0.5 : 0);
      const y = cy + r * hdy;
      const d = Math.hypot(x - cx, y - cy);
      if (d < maxR) {
        lattice.push({ x, y, fade: Math.pow(Math.max(0, 1 - d / maxR), 0.9) });
      }
    }
  }

  // Hex edges with subtle pointer wake
  ctx.lineWidth = 1;
  for (let i = 0; i < lattice.length; i++) {
    const a = lattice[i];
    for (let j = i + 1; j < lattice.length; j++) {
      const b = lattice[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < spacing * 0.98) {
        let alpha = Math.min(a.fade, b.fade) * (p.dark ? 0.13 : 0.11);
        if (pointer.active) {
          const mp = Math.hypot(
            (a.x + b.x) * 0.5 - pointer.x,
            (a.y + b.y) * 0.5 - pointer.y,
          );
          if (mp < 130) alpha += (1 - mp / 130) * 0.22;
        }
        ctx.strokeStyle = `rgba(${p.inkRgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }

  for (const pt of lattice) {
    let alpha = pt.fade * (p.dark ? 0.22 : 0.18);
    if (pointer.active) {
      const mp = Math.hypot(pt.x - pointer.x, pt.y - pointer.y);
      if (mp < 120) alpha += (1 - mp / 120) * 0.42;
    }
    ctx.fillStyle = `rgba(${p.inkRgb}, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 1.35, 0, Math.PI * 2);
    ctx.fill();
  }

  // Isometric projection helper (slightly lifted center for balanced framing)
  const parX = pointer.active ? ((pointer.x - cx) / w) * 6 : 0;
  const parY = pointer.active ? ((pointer.y - cy) / h) * 4 : 0;
  const iso = (u: number, v: number, z = 0): Pt => ({
    x: cx - parX + (u - v) * unit * 0.866,
    y: cy + unit * 0.22 - parY + (u + v) * unit * 0.5 - z * unit,
  });

  const drawBox = (
    u: number,
    v: number,
    du: number,
    dv: number,
    dz: number,
    z0 = 0,
    opts?: {
      top?: string;
      left?: string;
      right?: string;
      stroke?: string;
      lw?: number;
    },
  ) => {
    const p000 = iso(u, v, z0);
    const p100 = iso(u + du, v, z0);
    const p110 = iso(u + du, v + dv, z0);
    const p010 = iso(u, v + dv, z0);
    const p001 = iso(u, v, z0 + dz);
    const p101 = iso(u + du, v, z0 + dz);
    const p111 = iso(u + du, v + dv, z0 + dz);
    const p011 = iso(u, v + dv, z0 + dz);

    const stroke = opts?.stroke ?? p.ink;
    const lw = opts?.lw ?? 1.25;

    // Front-left face (v = v + dv)
    drawPolygon(ctx, [p010, p110, p111, p011], opts?.left ?? p.faceLeft, stroke, lw);
    // Front-right face (u = u + du)
    drawPolygon(ctx, [p100, p110, p111, p101], opts?.right ?? p.faceRight, stroke, lw);
    // Top face
    drawPolygon(ctx, [p001, p101, p111, p011], opts?.top ?? p.faceTop, stroke, lw);
  };

  // Gentle breathing float offsets per device
  const fPhone = Math.sin(t * 1.15) * 0.06;
  const fDesk = Math.sin(t * 1.15 + 1.5) * 0.06;
  const fHeim = Math.sin(t * 1.15 + 3.0) * 0.06;
  const fCar = Math.sin(t * 1.15 + 4.5) * 0.06;

  // Center Iroh Hex Node hub + expanding discovery wave
  const hubPt = iso(0, 0, 0.15);
  const pulse = (t * 0.34) % 1;
  ctx.strokeStyle = `rgba(${p.accentRgb}, ${((1 - pulse) * 0.32).toFixed(3)})`;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(hubPt.x, hubPt.y, 16 + pulse * unit * 1.9, 0, Math.PI * 2);
  ctx.stroke();

  // ------------------------------------------------------------------
  // LAYER 2: Encrypted P2P QUIC & BLE Sync Arcs
  // ------------------------------------------------------------------
  const anchors = {
    kompakt: iso(-2.35, -1.75, 0.32 + fPhone),
    desktop: iso(1.75, -2.15, 0.65 + fDesk),
    heim: iso(-1.9, 2.05, 0.55 + fHeim),
    gnist: iso(2.05, 1.75, 0.42 + fCar),
  };

  const links: { a: Pt; b: Pt; lift: number; speed: number; offset: number; dashed?: boolean }[] = [
    { a: anchors.kompakt, b: anchors.desktop, lift: 1.05, speed: 0.24, offset: 0.0 },
    { a: anchors.kompakt, b: anchors.heim, lift: 0.85, speed: 0.21, offset: 0.32 },
    { a: anchors.desktop, b: anchors.heim, lift: 0.72, speed: 0.19, offset: 0.64 },
    { a: anchors.kompakt, b: anchors.gnist, lift: 0.75, speed: 0.26, offset: 0.48, dashed: true },
    { a: anchors.desktop, b: hubPt, lift: 0.35, speed: 0.28, offset: 0.15 },
    { a: anchors.heim, b: hubPt, lift: 0.35, speed: 0.28, offset: 0.75 },
  ];

  for (const lk of links) {
    const mx = (lk.a.x + lk.b.x) * 0.5;
    const my = (lk.a.y + lk.b.y) * 0.5 - unit * lk.lift;

    ctx.save();
    ctx.setLineDash(lk.dashed ? [3, 4] : [5, 4]);
    ctx.strokeStyle = p.lineStrong;
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(lk.a.x, lk.a.y);
    ctx.quadraticCurveTo(mx, my, lk.b.x, lk.b.y);
    ctx.stroke();
    ctx.restore();

    const u = (t * lk.speed + lk.offset) % 1;
    const bez = (s: number): Pt => ({
      x: (1 - s) * (1 - s) * lk.a.x + 2 * (1 - s) * s * mx + s * s * lk.b.x,
      y: (1 - s) * (1 - s) * lk.a.y + 2 * (1 - s) * s * my + s * s * lk.b.y,
    });
    const head = bez(u);
    const tail = bez(Math.max(0, u - 0.14));

    const grad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
    grad.addColorStop(0, `rgba(${p.accentRgb}, 0)`);
    grad.addColorStop(1, `rgba(${p.accentRgb}, 0.85)`);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(tail.x, tail.y);
    ctx.lineTo(head.x, head.y);
    ctx.stroke();

    ctx.fillStyle = p.accent;
    ctx.beginPath();
    ctx.arc(head.x, head.y, 2.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw central Atlify Hex Node hub
  drawHexMark(ctx, hubPt.x, hubPt.y, Math.max(15, unit * 0.44), p, 1.8);

  // ------------------------------------------------------------------
  // LAYER 3: High-Fidelity Architectural Isometric Hardware Devices
  // ------------------------------------------------------------------

  // --- 1. MUDITA KOMPAKT E-INK PHONE (top-left) ---
  {
    const u0 = -3.05;
    const v0 = -2.55;
    const z = 0.18 + fPhone;
    // Soft ground shadow
    drawPolygon(
      ctx,
      [iso(u0, v0, 0), iso(u0 + 1.28, v0, 0), iso(u0 + 1.28, v0 + 1.88, 0), iso(u0, v0 + 1.88, 0)],
      `rgba(${p.inkRgb}, ${p.dark ? 0.12 : 0.06})`,
    );
    // Main compact thick chassis
    drawBox(u0, v0, 1.25, 1.85, 0.22, z);
    // Tactile side power button + offline+ switch along right flank
    drawBox(u0 + 1.25, v0 + 0.35, 0.05, 0.22, 0.08, z + 0.07, { lw: 1 });
    drawBox(u0 + 1.25, v0 + 0.72, 0.05, 0.32, 0.08, z + 0.07, {
      top: p.accent,
      left: p.accent,
      right: p.accent,
      stroke: p.ink,
      lw: 0.9,
    });
    // Crisp matte E-Ink recessed display panel
    const scr = [
      iso(u0 + 0.12, v0 + 0.2, z + 0.225),
      iso(u0 + 1.13, v0 + 0.2, z + 0.225),
      iso(u0 + 1.13, v0 + 1.62, z + 0.225),
      iso(u0 + 0.12, v0 + 1.62, z + 0.225),
    ];
    drawPolygon(ctx, scr, p.screenFill, p.lineStrong, 1.1);
    // Earpiece speaker slit at top bezel
    const s1 = iso(u0 + 0.48, v0 + 0.1, z + 0.225);
    const s2 = iso(u0 + 0.77, v0 + 0.1, z + 0.225);
    ctx.strokeStyle = p.lineStrong;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(s1.x, s1.y);
    ctx.lineTo(s2.x, s2.y);
    ctx.stroke();

    // Miniature monochrome E-Ink UI header + chat bubbles on screen
    const hdrL = iso(u0 + 0.16, v0 + 0.44, z + 0.228);
    const hdrR = iso(u0 + 1.09, v0 + 0.44, z + 0.228);
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(hdrL.x, hdrL.y);
    ctx.lineTo(hdrR.x, hdrR.y);
    ctx.stroke();

    // Incoming bubble (left)
    drawPolygon(
      ctx,
      [
        iso(u0 + 0.2, v0 + 0.56, z + 0.228),
        iso(u0 + 0.8, v0 + 0.56, z + 0.228),
        iso(u0 + 0.8, v0 + 0.84, z + 0.228),
        iso(u0 + 0.2, v0 + 0.84, z + 0.228),
      ],
      undefined,
      p.lineStrong,
      1,
    );
    // Outgoing bubble (right, thicker border like Skriv/Hvisk)
    drawPolygon(
      ctx,
      [
        iso(u0 + 0.44, v0 + 0.96, z + 0.228),
        iso(u0 + 1.04, v0 + 0.96, z + 0.228),
        iso(u0 + 1.04, v0 + 1.24, z + 0.228),
        iso(u0 + 0.44, v0 + 1.24, z + 0.228),
      ],
      undefined,
      p.ink,
      1.3,
    );
    // Unread / synced emerald dot on top bar
    const dot = iso(u0 + 0.98, v0 + 0.32, z + 0.228);
    ctx.fillStyle = p.accent;
    ctx.beginPath();
    ctx.arc(dot.x, dot.y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- 2. NATIVE DESKTOP LAPTOP (top-right) ---
  {
    const u0 = 0.95;
    const v0 = -2.95;
    const z = 0.16 + fDesk;
    // Soft ground shadow
    drawPolygon(
      ctx,
      [iso(u0, v0, 0), iso(u0 + 2.0, v0, 0), iso(u0 + 2.0, v0 + 1.48, 0), iso(u0, v0 + 1.48, 0)],
      `rgba(${p.inkRgb}, ${p.dark ? 0.12 : 0.06})`,
    );
    // Slim unibody base deck
    drawBox(u0, v0, 1.95, 1.42, 0.11, z);
    // Recessed keyboard well + fine key row lines
    drawPolygon(
      ctx,
      [
        iso(u0 + 0.16, v0 + 0.26, z + 0.115),
        iso(u0 + 1.79, v0 + 0.26, z + 0.115),
        iso(u0 + 1.79, v0 + 0.88, z + 0.115),
        iso(u0 + 0.16, v0 + 0.88, z + 0.115),
      ],
      p.screenFill,
      p.lineStrong,
      0.9,
    );
    ctx.strokeStyle = p.lineSoft;
    ctx.lineWidth = 0.9;
    for (let row = 1; row <= 3; row++) {
      const a = iso(u0 + 0.2, v0 + 0.26 + row * 0.155, z + 0.116);
      const b = iso(u0 + 1.75, v0 + 0.26 + row * 0.155, z + 0.116);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    // Precision glass trackpad
    drawPolygon(
      ctx,
      [
        iso(u0 + 0.66, v0 + 0.98, z + 0.115),
        iso(u0 + 1.29, v0 + 0.98, z + 0.115),
        iso(u0 + 1.29, v0 + 1.32, z + 0.115),
        iso(u0 + 0.66, v0 + 1.32, z + 0.115),
      ],
      undefined,
      p.lineStrong,
      0.9,
    );

    // Upright thin display lid (slight architectural angle)
    drawBox(u0 + 0.03, v0 + 0.02, 1.89, 0.09, 1.32, z + 0.11);
    // Display front bezel & GPUI 3-pane screen
    const screenPts = [
      iso(u0 + 0.12, v0 + 0.115, z + 0.22),
      iso(u0 + 1.83, v0 + 0.115, z + 0.22),
      iso(u0 + 1.83, v0 + 0.115, z + 1.34),
      iso(u0 + 0.12, v0 + 0.115, z + 1.34),
    ];
    drawPolygon(ctx, screenPts, p.screenFill, p.lineStrong, 1.0);
    // GPUI sidebar vertical divider
    const sb1 = iso(u0 + 0.62, v0 + 0.118, z + 0.24);
    const sb2 = iso(u0 + 0.62, v0 + 0.118, z + 1.32);
    ctx.strokeStyle = p.lineStrong;
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.moveTo(sb1.x, sb1.y);
    ctx.lineTo(sb2.x, sb2.y);
    ctx.stroke();
    // Miniature GPUI list items + message bars
    for (let i = 0; i < 4; i++) {
      const yz = z + 1.16 - i * 0.22;
      const l1 = iso(u0 + 0.2, v0 + 0.12, yz);
      const l2 = iso(u0 + 0.52, v0 + 0.12, yz);
      ctx.strokeStyle = i === 0 ? p.ink : p.lineStrong;
      ctx.lineWidth = i === 0 ? 1.5 : 1.0;
      ctx.beginPath();
      ctx.moveTo(l1.x, l1.y);
      ctx.lineTo(l2.x, l2.y);
      ctx.stroke();
    }
    // Right pane active lines + emerald online dot
    for (let i = 0; i < 3; i++) {
      const yz = z + 1.08 - i * 0.26;
      const r1 = iso(u0 + 0.74, v0 + 0.12, yz);
      const r2 = iso(u0 + (i === 1 ? 1.48 : 1.68), v0 + 0.12, yz);
      ctx.strokeStyle = i === 2 ? p.ink : p.lineStrong;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(r1.x, r1.y);
      ctx.lineTo(r2.x, r2.y);
      ctx.stroke();
    }
    const dDot = iso(u0 + 1.72, v0 + 0.12, z + 1.24);
    ctx.fillStyle = p.accent;
    ctx.beginPath();
    ctx.arc(dDot.x, dDot.y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- 3. HEIM HOME NODE ENCLOSURE (bottom-left) ---
  {
    const u0 = -2.55;
    const v0 = 1.45;
    const z = 0.14 + fHeim;
    // Soft ground shadow
    drawPolygon(
      ctx,
      [iso(u0, v0, 0), iso(u0 + 1.38, v0, 0), iso(u0 + 1.38, v0 + 1.38, 0), iso(u0, v0 + 1.38, 0)],
      `rgba(${p.inkRgb}, ${p.dark ? 0.12 : 0.06})`,
    );
    // Low rubber foot plinth
    drawBox(u0 + 0.08, v0 + 0.08, 1.2, 1.2, 0.08, z, { lw: 1 });
    // Main milled aluminum home server cube
    drawBox(u0, v0, 1.36, 1.36, 0.56, z + 0.08);
    // Top subtle recessed square bevel + etched mini hex mark
    drawPolygon(
      ctx,
      [
        iso(u0 + 0.14, v0 + 0.14, z + 0.644),
        iso(u0 + 1.22, v0 + 0.14, z + 0.644),
        iso(u0 + 1.22, v0 + 1.22, z + 0.644),
        iso(u0 + 0.14, v0 + 1.22, z + 0.644),
      ],
      undefined,
      p.lineSoft,
      0.95,
    );
    const topCenter = iso(u0 + 0.68, v0 + 0.68, z + 0.645);
    drawHexMark(ctx, topCenter.x, topCenter.y, Math.max(7, unit * 0.2), p, 1.2);

    // Side ventilation louvers along front-left face
    ctx.strokeStyle = p.lineStrong;
    ctx.lineWidth = 1.05;
    for (let i = 0; i < 4; i++) {
      const a = iso(u0 + 0.18 + i * 0.14, v0 + 1.365, z + 0.2);
      const b = iso(u0 + 0.18 + i * 0.14, v0 + 1.365, z + 0.48);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    // Ethernet + USB-C port cutouts on front-right face
    drawPolygon(
      ctx,
      [
        iso(u0 + 1.365, v0 + 0.3, z + 0.22),
        iso(u0 + 1.365, v0 + 0.54, z + 0.22),
        iso(u0 + 1.365, v0 + 0.54, z + 0.4),
        iso(u0 + 1.365, v0 + 0.3, z + 0.4),
      ],
      p.screenFill,
      p.lineStrong,
      0.95,
    );
    drawPolygon(
      ctx,
      [
        iso(u0 + 1.365, v0 + 0.68, z + 0.27),
        iso(u0 + 1.365, v0 + 0.88, z + 0.27),
        iso(u0 + 1.365, v0 + 0.88, z + 0.35),
        iso(u0 + 1.365, v0 + 0.68, z + 0.35),
      ],
      p.screenFill,
      p.lineStrong,
      0.95,
    );

    // Breathing emerald status LED on front corner
    const led = iso(u0 + 1.12, v0 + 1.365, z + 0.35);
    const ledGlow = 0.55 + 0.45 * Math.sin(t * 2.2);
    ctx.fillStyle = `rgba(${p.accentRgb}, ${(ledGlow * 0.3).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(led.x, led.y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.accent;
    ctx.beginPath();
    ctx.arc(led.x, led.y, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- 4. GNIST EV FASTBACK SILHOUETTE (bottom-right) ---
  {
    const u0 = 1.15;
    const v0 = 1.18;
    const z = 0.14 + fCar;

    // Soft ground shadow beneath vehicle
    drawPolygon(
      ctx,
      [
        iso(u0 - 0.05, v0 - 0.05, 0),
        iso(u0 + 2.1, v0 - 0.05, 0),
        iso(u0 + 2.1, v0 + 1.12, 0),
        iso(u0 - 0.05, v0 + 1.12, 0),
      ],
      `rgba(${p.inkRgb}, ${p.dark ? 0.12 : 0.06})`,
    );

    // Subtle pulsing BLE proximity ring around car
    const bleWave = (t * 0.45 + 0.5) % 1;
    const carCenter = iso(u0 + 1.0, v0 + 0.52, z + 0.05);
    ctx.save();
    ctx.strokeStyle = `rgba(${p.accentRgb}, ${((1 - bleWave) * 0.34).toFixed(3)})`;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(
      carCenter.x,
      carCenter.y,
      unit * (0.95 + bleWave * 0.8),
      unit * (0.55 + bleWave * 0.48),
      0,
      0,
      Math.PI * 2,
    );
    ctx.stroke();
    ctx.restore();

    // Sculpted lower fastback body (rear u0 -> nose u0+2.0)
    // Side silhouette along front-left flank (v = v0 + 1.05)
    const bodyLeft = [
      iso(u0, v0 + 1.05, z + 0.1),
      iso(u0 + 2.0, v0 + 1.05, z + 0.08),
      iso(u0 + 2.04, v0 + 1.05, z + 0.25),
      iso(u0 + 1.72, v0 + 1.05, z + 0.42),
      iso(u0 + 1.38, v0 + 1.05, z + 0.46),
      iso(u0 + 0.12, v0 + 1.05, z + 0.48),
      iso(u0, v0 + 1.05, z + 0.34),
    ];
    drawPolygon(ctx, bodyLeft, p.faceLeft, p.ink, 1.3);

    // Front bumper / fascia (u = u0 + 2.0)
    const fascia = [
      iso(u0 + 2.0, v0 + 0.05, z + 0.08),
      iso(u0 + 2.0, v0 + 1.05, z + 0.08),
      iso(u0 + 2.04, v0 + 1.05, z + 0.25),
      iso(u0 + 2.04, v0 + 0.05, z + 0.25),
    ];
    drawPolygon(ctx, fascia, p.faceRight, p.ink, 1.3);

    // Hood sloping plane
    const hood = [
      iso(u0 + 1.38, v0 + 0.05, z + 0.46),
      iso(u0 + 2.04, v0 + 0.05, z + 0.25),
      iso(u0 + 2.04, v0 + 1.05, z + 0.25),
      iso(u0 + 1.38, v0 + 1.05, z + 0.46),
    ];
    drawPolygon(ctx, hood, p.faceTop, p.ink, 1.25);

    // Rear deck & beltline top
    const rearDeck = [
      iso(u0, v0 + 0.05, z + 0.46),
      iso(u0 + 0.35, v0 + 0.05, z + 0.48),
      iso(u0 + 0.35, v0 + 1.05, z + 0.48),
      iso(u0, v0 + 1.05, z + 0.46),
    ];
    drawPolygon(ctx, rearDeck, p.faceTop, p.ink, 1.2);

    // Sculpted fastback cabin greenhouse (sloped windshield + panoramic glass roof)
    const cabinSide = [
      iso(u0 + 0.28, v0 + 1.0, z + 0.47),
      iso(u0 + 1.4, v0 + 1.0, z + 0.45),
      iso(u0 + 1.08, v0 + 0.9, z + 0.8),
      iso(u0 + 0.56, v0 + 0.9, z + 0.8),
    ];
    drawPolygon(ctx, cabinSide, p.screenFill, p.ink, 1.25);

    // Windshield glass
    const windshield = [
      iso(u0 + 1.4, v0 + 0.1, z + 0.45),
      iso(u0 + 1.4, v0 + 1.0, z + 0.45),
      iso(u0 + 1.08, v0 + 0.9, z + 0.8),
      iso(u0 + 1.08, v0 + 0.2, z + 0.8),
    ];
    drawPolygon(ctx, windshield, p.screenFill, p.ink, 1.25);

    // Panoramic roof glass
    const roof = [
      iso(u0 + 0.56, v0 + 0.2, z + 0.8),
      iso(u0 + 1.08, v0 + 0.2, z + 0.8),
      iso(u0 + 1.08, v0 + 0.9, z + 0.8),
      iso(u0 + 0.56, v0 + 0.9, z + 0.8),
    ];
    drawPolygon(ctx, roof, p.faceTop, p.ink, 1.25);

    // B-pillar window line
    const bp1 = iso(u0 + 0.84, v0 + 0.95, z + 0.46);
    const bp2 = iso(u0 + 0.82, v0 + 0.9, z + 0.79);
    ctx.strokeStyle = p.lineStrong;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(bp1.x, bp1.y);
    ctx.lineTo(bp2.x, bp2.y);
    ctx.stroke();

    // Isometric elliptical wheels (front + rear) with hub accent
    for (const wu of [u0 + 0.44, u0 + 1.56]) {
      const wc = iso(wu, v0 + 1.06, z + 0.12);
      ctx.save();
      ctx.translate(wc.x, wc.y);
      ctx.rotate(-0.46);
      ctx.fillStyle = p.bg;
      ctx.strokeStyle = p.ink;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, unit * 0.22, unit * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = p.lineStrong;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, unit * 0.1, unit * 0.06, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Crisp LED headlight bar
    const hl1 = iso(u0 + 2.02, v0 + 0.76, z + 0.22);
    const hl2 = iso(u0 + 2.02, v0 + 0.98, z + 0.22);
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 1.8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(hl1.x, hl1.y);
    ctx.lineTo(hl2.x, hl2.y);
    ctx.stroke();
  }

  // ------------------------------------------------------------------
  // LAYER 4: Quiet Architectural Hardware Labels (with subtle backdrop)
  // ------------------------------------------------------------------
  ctx.font = '500 10px "Geist Mono", ui-monospace, monospace';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const tags: [string, Pt, number][] = [
    ["kompakt · e-ink", iso(-2.45, -0.3, 0), 18],
    ["desktop · gpui", iso(2.05, -0.95, 0), 16],
    ["heim · home node", iso(-1.65, 3.2, 0), 16],
    ["gnist · ble key", iso(2.3, 2.95, 0), 20],
  ];
  for (const [label, pt, dy] of tags) {
    const lx = Math.max(54, Math.min(w - 54, pt.x));
    const ly = Math.max(18, Math.min(h - 32, pt.y + dy));
    const tw = ctx.measureText(label).width;
    const pw = tw + 12;
    const ph = 18;
    ctx.save();
    ctx.fillStyle = p.dark ? "rgba(10, 10, 12, 0.86)" : "rgba(250, 250, 250, 0.88)";
    ctx.strokeStyle = p.lineSoft;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(lx - pw / 2, ly - ph / 2, pw, ph, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = p.muted;
    ctx.fillText(label, lx, ly + 0.5);
    ctx.restore();
  }
}
