import { useIsDark } from "@atlify/ui";
import { createEffect, onCleanup, onMount } from "solid-js";

interface Palette {
  dark: boolean;
  canvasBg: string;
  ink: string;
  inkRgb: string;
  muted: string;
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
        canvasBg: "#0a0a0a",
        ink: "#ededed",
        inkRgb: "237, 237, 237",
        muted: "#9a9aa2",
        faceTop: "#151518",
        faceLeft: "#101013",
        faceRight: "#0c0c0f",
        screenFill: "#0a0a0a",
        lineSoft: "rgba(237, 237, 237, 0.08)",
        lineStrong: "rgba(237, 237, 237, 0.25)",
        accent: "#30a46c",
        accentRgb: "48, 164, 108",
      }
    : {
        dark: false,
        canvasBg: "#ffffff",
        ink: "#111111",
        inkRgb: "17, 17, 17",
        muted: "#52525b",
        faceTop: "#ffffff",
        faceLeft: "#f2f2f5",
        faceRight: "#e6e6eb",
        screenFill: "#fafafa",
        lineSoft: "rgba(17, 17, 17, 0.08)",
        lineStrong: "rgba(17, 17, 17, 0.24)",
        accent: "#15803d",
        accentRgb: "21, 128, 61",
      };
}

type Pt = { x: number; y: number };

// Exact Atlify Hex Node master mark paths (from standards/assets/logos/atlify.svg, 64x64 viewBox)
const HEX_INNER_D = "M41.5 26.5L32 21L22.5 26.5V37.5L32 43L41.5 37.5V26.5Z";
const HEX_OUTER_D = "M41.5 37.5L47.5 41L53 37.8V20.2L32 8L11 20.2V43.8L32 56L45.5 48.2";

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

    const hexInner = new Path2D(HEX_INNER_D);
    const hexOuter = new Path2D(HEX_OUTER_D);

    const pointer = { x: 0, y: 0, active: false };
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
      schedule();
    };
    const onLeave = () => {
      pointer.active = false;
      schedule();
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let rafId = 0;
    let visible = false;
    const schedule = () => {
      if (visible && !rafId) rafId = requestAnimationFrame(draw);
    };
    const start = performance.now();

    const draw = (now: number) => {
      rafId = 0;
      if (!visible) return;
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
        renderScene(ctx, rect.width, rect.height, t, pointer, p, hexInner, hexOuter);
        ctx.restore();
      }
      if (!reducedMotion.matches) schedule();
    };

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    intersection.observe(canvas);
    const size = new ResizeObserver(schedule);
    size.observe(canvas);
    reducedMotion.addEventListener("change", schedule);
    document.fonts.addEventListener("loadingdone", schedule);
    createEffect(() => {
      isDark();
      schedule();
    });
    onCleanup(() => {
      visible = false;
      cancelAnimationFrame(rafId);
      intersection.disconnect();
      size.disconnect();
      reducedMotion.removeEventListener("change", schedule);
      document.fonts.removeEventListener("loadingdone", schedule);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    });
  });

  return (
    <div
      class="relative h-[310px] w-full sm:h-[460px]"
      style={{
        "mask-image":
          "radial-gradient(ellipse 78% 76% at 50% 50%, black 58%, rgba(0, 0, 0, 0.72) 78%, transparent 100%)",
        "-webkit-mask-image":
          "radial-gradient(ellipse 78% 76% at 50% 50%, black 58%, rgba(0, 0, 0, 0.72) 78%, transparent 100%)",
      }}
    >
      <canvas
        ref={canvasRef}
        aria-label="Interactive visualization of Atlify devices syncing peer-to-peer over Iroh"
        class="block h-full w-full"
      />
    </div>
  );
}

function drawOfficialHexLogo(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  sizePx: number,
  p: Palette,
  hexInner: Path2D,
  hexOuter: Path2D,
  withBackdrop = true,
) {
  const s = sizePx / 64;
  ctx.save();
  ctx.translate(cx, cy);

  if (withBackdrop) {
    // Subtle translucent backdrop halo so lattice edges dissolve cleanly behind the mark
    ctx.beginPath();
    ctx.arc(0, 0, sizePx * 0.56, 0, Math.PI * 2);
    ctx.fillStyle = p.dark ? "rgba(10, 10, 10, 0.88)" : "rgba(255, 255, 255, 0.90)";
    ctx.fill();
  }

  ctx.scale(s, s);
  ctx.translate(-32, -32);

  ctx.strokeStyle = p.ink;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  ctx.lineWidth = 4.6;
  ctx.stroke(hexInner);

  ctx.lineWidth = 4.8;
  ctx.stroke(hexOuter);

  ctx.fillStyle = p.ink;
  ctx.beginPath();
  ctx.arc(32, 32, 3.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function renderScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  pointer: { x: number; y: number; active: boolean },
  p: Palette,
  hexInner: Path2D,
  hexOuter: Path2D,
) {
  // Transparent canvas so it floats seamlessly over the page background
  ctx.clearRect(0, 0, w, h);

  const cx = w * 0.5;
  const cy = h * 0.5;
  const unit = Math.min(w, h) * 0.082;

  // ------------------------------------------------------------------
  // LAYER 1: Ephemeral Hex Mesh Constellation background
  // ------------------------------------------------------------------
  const spacing = Math.min(w, h) * 0.135;
  const hdx = spacing * Math.sqrt(3) * 0.5;
  const hdy = spacing * 0.75;
  const cols = Math.ceil(w / hdx) + 2;
  const rows = Math.ceil(h / hdy) + 2;
  const cOff = Math.floor(cols / 2);
  const rOff = Math.floor(rows / 2);
  const maxR = Math.min(w, h) * 0.54;

  const lattice: { x: number; y: number; fade: number }[] = [];
  for (let r = -rOff; r <= rOff; r++) {
    for (let q = -cOff; q <= cOff; q++) {
      const x = cx + q * hdx + (r % 2 !== 0 ? hdx * 0.5 : 0);
      const y = cy + r * hdy;
      const d = Math.hypot((x - cx) * 0.9, y - cy);
      if (d < maxR) {
        const fade = Math.pow(Math.max(0, 1 - d / maxR), 1.35);
        lattice.push({ x, y, fade });
      }
    }
  }

  ctx.lineWidth = 1;
  for (let i = 0; i < lattice.length; i++) {
    const a = lattice[i];
    for (let j = i + 1; j < lattice.length; j++) {
      const b = lattice[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < spacing * 0.98) {
        let alpha = Math.min(a.fade, b.fade) * (p.dark ? 0.16 : 0.13);
        if (pointer.active) {
          const mp = Math.hypot(
            (a.x + b.x) * 0.5 - pointer.x,
            (a.y + b.y) * 0.5 - pointer.y,
          );
          if (mp < 125) alpha += (1 - mp / 125) * 0.24 * Math.min(a.fade, b.fade) * 1.8;
        }
        if (alpha > 0.006) {
          ctx.strokeStyle = `rgba(${p.inkRgb}, ${Math.min(0.45, alpha).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
  }

  for (const pt of lattice) {
    let alpha = pt.fade * (p.dark ? 0.26 : 0.2);
    if (pointer.active) {
      const mp = Math.hypot(pt.x - pointer.x, pt.y - pointer.y);
      if (mp < 115) alpha += (1 - mp / 115) * 0.4 * pt.fade;
    }
    if (alpha > 0.01) {
      ctx.fillStyle = `rgba(${p.inkRgb}, ${Math.min(0.7, alpha).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 1.35, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Isometric projection helper with gentle parallax
  const parX = pointer.active ? ((pointer.x - cx) / w) * 5 : 0;
  const parY = pointer.active ? ((pointer.y - cy) / h) * 3.5 : 0;
  const iso = (u: number, v: number, z = 0): Pt => ({
    x: cx - parX + (u - v) * unit * 0.866,
    y: cy + unit * 0.1 - parY + (u + v) * unit * 0.5 - z * unit,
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
    const lw = opts?.lw ?? 1.2;

    drawPolygon(ctx, [p010, p110, p111, p011], opts?.left ?? p.faceLeft, stroke, lw);
    drawPolygon(ctx, [p100, p110, p111, p101], opts?.right ?? p.faceRight, stroke, lw);
    drawPolygon(ctx, [p001, p101, p111, p011], opts?.top ?? p.faceTop, stroke, lw);
  };

  // Gentle breathing float offsets
  const fPhone = Math.sin(t * 1.1) * 0.05;
  const fDesk = Math.sin(t * 1.1 + 1.5) * 0.05;
  const fHeim = Math.sin(t * 1.1 + 3.0) * 0.05;
  const fCar = Math.sin(t * 1.1 + 4.5) * 0.05;

  // ------------------------------------------------------------------
  // LAYER 2: Pure Device-to-Device P2P Mesh (Zero Central Server)
  // ------------------------------------------------------------------
  const carCenter = iso(1.95, 1.85, 0.28 + fCar);
  const anchors = {
    kompakt: iso(-2.25, -1.65, 0.3 + fPhone),
    desktop: iso(1.7, -2.0, 0.62 + fDesk),
    heim: iso(-1.85, 1.95, 0.5 + fHeim),
    gnist: carCenter,
  };

  // Subtle peer-level discovery pulses radiating from each user-owned device (equal peers, no center)
  const peerPulses: [Pt, number][] = [
    [anchors.kompakt, 0.0],
    [anchors.desktop, 0.33],
    [anchors.heim, 0.66],
  ];
  for (const [pt, phase] of peerPulses) {
    const wave = (t * 0.28 + phase) % 1;
    ctx.strokeStyle = `rgba(${p.accentRgb}, ${((1 - wave) * 0.22).toFixed(3)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 14 + wave * unit * 1.35, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Strictly peer-to-peer links between devices (bidirectional packets, no hub)
  const links: {
    a: Pt;
    b: Pt;
    lift: number;
    speed: number;
    offset: number;
    reverse?: boolean;
    dashed?: boolean;
  }[] = [
    { a: anchors.kompakt, b: anchors.desktop, lift: 0.92, speed: 0.22, offset: 0.0 },
    { a: anchors.desktop, b: anchors.kompakt, lift: 0.92, speed: 0.22, offset: 0.52 },
    { a: anchors.kompakt, b: anchors.heim, lift: 0.78, speed: 0.19, offset: 0.24 },
    { a: anchors.heim, b: anchors.kompakt, lift: 0.78, speed: 0.19, offset: 0.74 },
    { a: anchors.desktop, b: anchors.heim, lift: 0.55, speed: 0.17, offset: 0.38 },
    { a: anchors.heim, b: anchors.desktop, lift: 0.55, speed: 0.17, offset: 0.88 },
    { a: anchors.kompakt, b: anchors.gnist, lift: 0.65, speed: 0.24, offset: 0.15, dashed: true },
  ];

  // Draw each unique geometric arc once, then animate bidirectional peer packets along them
  const drawnArcs = new Set<string>();
  for (const lk of links) {
    const key = [
      Math.round(Math.min(lk.a.x, lk.b.x)),
      Math.round(Math.min(lk.a.y, lk.b.y)),
      Math.round(Math.max(lk.a.x, lk.b.x)),
      Math.round(Math.max(lk.a.y, lk.b.y)),
    ].join(":");
    const mx = (lk.a.x + lk.b.x) * 0.5;
    const my = (lk.a.y + lk.b.y) * 0.5 - unit * lk.lift;

    if (!drawnArcs.has(key)) {
      drawnArcs.add(key);
      ctx.save();
      ctx.setLineDash(lk.dashed ? [3, 4] : [5, 4]);
      ctx.strokeStyle = p.lineStrong;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(lk.a.x, lk.a.y);
      ctx.quadraticCurveTo(mx, my, lk.b.x, lk.b.y);
      ctx.stroke();
      ctx.restore();
    }

    const u = (t * lk.speed + lk.offset) % 1;
    const bez = (s: number): Pt => ({
      x: (1 - s) * (1 - s) * lk.a.x + 2 * (1 - s) * s * mx + s * s * lk.b.x,
      y: (1 - s) * (1 - s) * lk.a.y + 2 * (1 - s) * s * my + s * s * lk.b.y,
    });
    const head = bez(u);
    const tail = bez(Math.max(0, u - 0.13));

    const grad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
    grad.addColorStop(0, `rgba(${p.accentRgb}, 0)`);
    grad.addColorStop(1, `rgba(${p.accentRgb}, 0.85)`);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(tail.x, tail.y);
    ctx.lineTo(head.x, head.y);
    ctx.stroke();

    ctx.fillStyle = p.accent;
    ctx.beginPath();
    ctx.arc(head.x, head.y, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // ------------------------------------------------------------------
  // LAYER 3: Hardware Ecosystem
  // ------------------------------------------------------------------

  // --- 1. MUDITA KOMPAKT E-INK PHONE (top-left) ---
  {
    const u0 = -2.9;
    const v0 = -2.45;
    const z = 0.16 + fPhone;
    drawPolygon(
      ctx,
      [iso(u0, v0, 0), iso(u0 + 1.24, v0, 0), iso(u0 + 1.24, v0 + 1.82, 0), iso(u0, v0 + 1.82, 0)],
      `rgba(${p.inkRgb}, ${p.dark ? 0.1 : 0.05})`,
    );
    drawBox(u0, v0, 1.22, 1.8, 0.21, z);
    // Physical power button + emerald Offline+ slider switch
    drawBox(u0 + 1.22, v0 + 0.34, 0.05, 0.2, 0.07, z + 0.07, { lw: 0.95 });
    drawBox(u0 + 1.22, v0 + 0.68, 0.05, 0.3, 0.07, z + 0.07, {
      top: p.accent,
      left: p.accent,
      right: p.accent,
      stroke: p.ink,
      lw: 0.85,
    });
    // Matte E-Ink screen inset
    drawPolygon(
      ctx,
      [
        iso(u0 + 0.12, v0 + 0.2, z + 0.215),
        iso(u0 + 1.1, v0 + 0.2, z + 0.215),
        iso(u0 + 1.1, v0 + 1.58, z + 0.215),
        iso(u0 + 0.12, v0 + 1.58, z + 0.215),
      ],
      p.screenFill,
      p.lineStrong,
      1.05,
    );
    // Earpiece slot
    const s1 = iso(u0 + 0.46, v0 + 0.1, z + 0.215);
    const s2 = iso(u0 + 0.76, v0 + 0.1, z + 0.215);
    ctx.strokeStyle = p.lineStrong;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(s1.x, s1.y);
    ctx.lineTo(s2.x, s2.y);
    ctx.stroke();
    // E-Ink UI header rule & bubbles
    const hdrL = iso(u0 + 0.16, v0 + 0.44, z + 0.218);
    const hdrR = iso(u0 + 1.06, v0 + 0.44, z + 0.218);
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(hdrL.x, hdrL.y);
    ctx.lineTo(hdrR.x, hdrR.y);
    ctx.stroke();
    drawPolygon(
      ctx,
      [
        iso(u0 + 0.2, v0 + 0.56, z + 0.218),
        iso(u0 + 0.78, v0 + 0.56, z + 0.218),
        iso(u0 + 0.78, v0 + 0.82, z + 0.218),
        iso(u0 + 0.2, v0 + 0.82, z + 0.218),
      ],
      undefined,
      p.lineStrong,
      0.95,
    );
    drawPolygon(
      ctx,
      [
        iso(u0 + 0.42, v0 + 0.94, z + 0.218),
        iso(u0 + 1.0, v0 + 0.94, z + 0.218),
        iso(u0 + 1.0, v0 + 1.2, z + 0.218),
        iso(u0 + 0.42, v0 + 1.2, z + 0.218),
      ],
      undefined,
      p.ink,
      1.25,
    );
    const dot = iso(u0 + 0.94, v0 + 0.32, z + 0.218);
    ctx.fillStyle = p.accent;
    ctx.beginPath();
    ctx.arc(dot.x, dot.y, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- 2. NATIVE DESKTOP LAPTOP (top-right) ---
  {
    const u0 = 0.88;
    const v0 = -2.85;
    const z = 0.14 + fDesk;
    drawPolygon(
      ctx,
      [iso(u0, v0, 0), iso(u0 + 1.9, v0, 0), iso(u0 + 1.9, v0 + 1.4, 0), iso(u0, v0 + 1.4, 0)],
      `rgba(${p.inkRgb}, ${p.dark ? 0.1 : 0.05})`,
    );
    drawBox(u0, v0, 1.88, 1.38, 0.1, z);
    drawPolygon(
      ctx,
      [
        iso(u0 + 0.15, v0 + 0.25, z + 0.105),
        iso(u0 + 1.72, v0 + 0.25, z + 0.105),
        iso(u0 + 1.72, v0 + 0.85, z + 0.105),
        iso(u0 + 0.15, v0 + 0.85, z + 0.105),
      ],
      p.screenFill,
      p.lineStrong,
      0.85,
    );
    ctx.strokeStyle = p.lineSoft;
    ctx.lineWidth = 0.85;
    for (let row = 1; row <= 3; row++) {
      const a = iso(u0 + 0.19, v0 + 0.25 + row * 0.15, z + 0.106);
      const b = iso(u0 + 1.68, v0 + 0.25 + row * 0.15, z + 0.106);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    drawPolygon(
      ctx,
      [
        iso(u0 + 0.64, v0 + 0.94, z + 0.105),
        iso(u0 + 1.24, v0 + 0.94, z + 0.105),
        iso(u0 + 1.24, v0 + 1.28, z + 0.105),
        iso(u0 + 0.64, v0 + 1.28, z + 0.105),
      ],
      undefined,
      p.lineStrong,
      0.85,
    );

    drawBox(u0 + 0.03, v0 + 0.02, 1.82, 0.08, 1.26, z + 0.1);
    drawPolygon(
      ctx,
      [
        iso(u0 + 0.12, v0 + 0.105, z + 0.2),
        iso(u0 + 1.76, v0 + 0.105, z + 0.2),
        iso(u0 + 1.76, v0 + 0.105, z + 1.28),
        iso(u0 + 0.12, v0 + 0.105, z + 1.28),
      ],
      p.screenFill,
      p.lineStrong,
      0.95,
    );
    const sb1 = iso(u0 + 0.6, v0 + 0.108, z + 0.22);
    const sb2 = iso(u0 + 0.6, v0 + 0.108, z + 1.26);
    ctx.strokeStyle = p.lineStrong;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(sb1.x, sb1.y);
    ctx.lineTo(sb2.x, sb2.y);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const yz = z + 1.1 - i * 0.21;
      const l1 = iso(u0 + 0.2, v0 + 0.11, yz);
      const l2 = iso(u0 + 0.5, v0 + 0.11, yz);
      ctx.strokeStyle = i === 0 ? p.ink : p.lineStrong;
      ctx.lineWidth = i === 0 ? 1.4 : 0.95;
      ctx.beginPath();
      ctx.moveTo(l1.x, l1.y);
      ctx.lineTo(l2.x, l2.y);
      ctx.stroke();
    }
    for (let i = 0; i < 3; i++) {
      const yz = z + 1.04 - i * 0.25;
      const r1 = iso(u0 + 0.72, v0 + 0.11, yz);
      const r2 = iso(u0 + (i === 1 ? 1.44 : 1.62), v0 + 0.11, yz);
      ctx.strokeStyle = i === 2 ? p.ink : p.lineStrong;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(r1.x, r1.y);
      ctx.lineTo(r2.x, r2.y);
      ctx.stroke();
    }
    const dDot = iso(u0 + 1.65, v0 + 0.11, z + 1.18);
    ctx.fillStyle = p.accent;
    ctx.beginPath();
    ctx.arc(dDot.x, dDot.y, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- 3. HEIM HOME NODE ENCLOSURE (bottom-left) ---
  {
    const u0 = -2.45;
    const v0 = 1.35;
    const z = 0.14 + fHeim;
    drawPolygon(
      ctx,
      [iso(u0, v0, 0), iso(u0 + 1.32, v0, 0), iso(u0 + 1.32, v0 + 1.32, 0), iso(u0, v0 + 1.32, 0)],
      `rgba(${p.inkRgb}, ${p.dark ? 0.1 : 0.05})`,
    );
    drawBox(u0 + 0.07, v0 + 0.07, 1.18, 1.18, 0.07, z, { lw: 0.95 });
    drawBox(u0, v0, 1.32, 1.32, 0.54, z + 0.07);
    drawPolygon(
      ctx,
      [
        iso(u0 + 0.14, v0 + 0.14, z + 0.614),
        iso(u0 + 1.18, v0 + 0.14, z + 0.614),
        iso(u0 + 1.18, v0 + 1.18, z + 0.614),
        iso(u0 + 0.14, v0 + 1.18, z + 0.614),
      ],
      undefined,
      p.lineSoft,
      0.9,
    );
    const topCenter = iso(u0 + 0.66, v0 + 0.66, z + 0.615);
    drawOfficialHexLogo(ctx, topCenter.x, topCenter.y, Math.max(15, unit * 0.44), p, hexInner, hexOuter, false);

    ctx.strokeStyle = p.lineStrong;
    ctx.lineWidth = 1.0;
    for (let i = 0; i < 4; i++) {
      const a = iso(u0 + 0.18 + i * 0.13, v0 + 1.325, z + 0.19);
      const b = iso(u0 + 0.18 + i * 0.13, v0 + 1.325, z + 0.45);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    drawPolygon(
      ctx,
      [
        iso(u0 + 1.325, v0 + 0.28, z + 0.21),
        iso(u0 + 1.325, v0 + 0.52, z + 0.21),
        iso(u0 + 1.325, v0 + 0.52, z + 0.38),
        iso(u0 + 1.325, v0 + 0.28, z + 0.38),
      ],
      p.screenFill,
      p.lineStrong,
      0.9,
    );
    drawPolygon(
      ctx,
      [
        iso(u0 + 1.325, v0 + 0.66, z + 0.26),
        iso(u0 + 1.325, v0 + 0.85, z + 0.26),
        iso(u0 + 1.325, v0 + 0.85, z + 0.34),
        iso(u0 + 1.325, v0 + 0.66, z + 0.34),
      ],
      p.screenFill,
      p.lineStrong,
      0.9,
    );

    const led = iso(u0 + 1.08, v0 + 1.325, z + 0.33);
    const ledGlow = 0.55 + 0.45 * Math.sin(t * 2.2);
    ctx.fillStyle = `rgba(${p.accentRgb}, ${(ledGlow * 0.32).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(led.x, led.y, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.accent;
    ctx.beginPath();
    ctx.arc(led.x, led.y, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- 4. GNIST MINIMALIST ISOMETRIC EV (bottom-right, matching hardware fidelity) ---
  {
    const u0 = 1.05;
    const v0 = 1.25;
    const W = 0.96; // width along v
    const z = 0.12 + fCar;

    // Helper: project a 3D circle in the (u, z) wheel plane cleanly through iso()
    const drawIsoWheel = (uc: number, vc: number, zc: number, r: number, innerR: number) => {
      const ring = (rad: number) => {
        const pts: Pt[] = [];
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * Math.PI * 2;
          pts.push(iso(uc + Math.cos(a) * rad, vc, zc + Math.sin(a) * rad));
        }
        return pts;
      };
      drawPolygon(ctx, ring(r), p.canvasBg, p.ink, 1.25);
      drawPolygon(ctx, ring(innerR), undefined, p.lineStrong, 0.95);
    };

    // Subtle pulsing BLE proximity ring on ground plane
    const bleWave = (t * 0.4 + 0.45) % 1;
    const groundCenter = iso(u0 + 1.08, v0 + W * 0.5, 0);
    ctx.save();
    ctx.strokeStyle = `rgba(${p.accentRgb}, ${((1 - bleWave) * 0.28).toFixed(3)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(
      groundCenter.x,
      groundCenter.y,
      unit * (1.1 + bleWave * 0.7),
      unit * (0.55 + bleWave * 0.35),
      0.22,
      0,
      Math.PI * 2,
    );
    ctx.stroke();
    ctx.restore();

    // Soft ground shadow
    drawPolygon(
      ctx,
      [
        iso(u0 + 0.04, v0, 0),
        iso(u0 + 2.16, v0, 0),
        iso(u0 + 2.16, v0 + W, 0),
        iso(u0 + 0.04, v0 + W, 0),
      ],
      `rgba(${p.inkRgb}, ${p.dark ? 0.1 : 0.05})`,
    );

    // Sleek low fastback profile (u from rear u0 -> nose u0 + 2.18, height z)
    // Top beltline & greenhouse coordinates (matching exact 1.2px wireframe style)
    const rearB = u0;
    const trunkEnd = u0 + 0.34;
    const roofRear = u0 + 0.68;
    const roofFront = u0 + 1.24;
    const hoodBase = u0 + 1.56;
    const noseTop = u0 + 2.12;
    const noseBot = u0 + 2.18;

    const zFloor = z + 0.09;
    const zBeltRear = z + 0.36;
    const zBeltFront = z + 0.33;
    const zNose = z + 0.21;
    const zRoof = z + 0.62;

    // 1. Far-side top surfaces first (clean painter's order)
    // Rear deck lid
    drawPolygon(
      ctx,
      [
        iso(rearB + 0.04, v0 + 0.04, zBeltRear),
        iso(trunkEnd, v0 + 0.04, zBeltRear + 0.01),
        iso(trunkEnd, v0 + W - 0.04, zBeltRear + 0.01),
        iso(rearB + 0.04, v0 + W - 0.04, zBeltRear),
      ],
      p.faceTop,
      p.ink,
      1.15,
    );
    // Sloped hood
    drawPolygon(
      ctx,
      [
        iso(hoodBase, v0 + 0.04, zBeltFront),
        iso(noseTop, v0 + 0.08, zNose),
        iso(noseTop, v0 + W - 0.08, zNose),
        iso(hoodBase, v0 + W - 0.04, zBeltFront),
      ],
      p.faceTop,
      p.ink,
      1.2,
    );
    // Front fascia / nose face
    drawPolygon(
      ctx,
      [
        iso(noseTop, v0 + 0.08, zNose),
        iso(noseBot, v0 + 0.1, zFloor + 0.02),
        iso(noseBot, v0 + W - 0.1, zFloor + 0.02),
        iso(noseTop, v0 + W - 0.08, zNose),
      ],
      p.faceRight,
      p.ink,
      1.2,
    );

    // 2. Sculpted near-side lower body flank
    drawPolygon(
      ctx,
      [
        iso(rearB + 0.04, v0 + W, zBeltRear),
        iso(hoodBase, v0 + W, zBeltFront),
        iso(noseTop, v0 + W - 0.04, zNose),
        iso(noseBot, v0 + W - 0.06, zFloor + 0.01),
        iso(rearB + 0.06, v0 + W, zFloor),
        iso(rearB, v0 + W, zFloor + 0.12),
      ],
      p.faceLeft,
      p.ink,
      1.25,
    );

    // Subtle character crease line along door flank
    const cr1 = iso(rearB + 0.16, v0 + W + 0.005, zBeltRear - 0.1);
    const cr2 = iso(noseTop - 0.16, v0 + W + 0.005, zBeltFront - 0.1);
    ctx.strokeStyle = p.lineSoft;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(cr1.x, cr1.y);
    ctx.lineTo(cr2.x, cr2.y);
    ctx.stroke();

    // 3. Taut fastback greenhouse (rear glass + panoramic roof + windshield + side window)
    const cabInset = 0.13;
    // Rear fastback glass
    drawPolygon(
      ctx,
      [
        iso(trunkEnd, v0 + 0.08, zBeltRear + 0.01),
        iso(roofRear, v0 + cabInset, zRoof),
        iso(roofRear, v0 + W - cabInset, zRoof),
        iso(trunkEnd, v0 + W - 0.08, zBeltRear + 0.01),
      ],
      p.screenFill,
      p.ink,
      1.15,
    );
    // Panoramic glass roof
    drawPolygon(
      ctx,
      [
        iso(roofRear, v0 + cabInset, zRoof),
        iso(roofFront, v0 + cabInset, zRoof),
        iso(roofFront, v0 + W - cabInset, zRoof),
        iso(roofRear, v0 + W - cabInset, zRoof),
      ],
      p.faceTop,
      p.ink,
      1.2,
    );
    // Sloped front windshield
    drawPolygon(
      ctx,
      [
        iso(roofFront, v0 + cabInset, zRoof),
        iso(hoodBase, v0 + 0.08, zBeltFront),
        iso(hoodBase, v0 + W - 0.08, zBeltFront),
        iso(roofFront, v0 + W - cabInset, zRoof),
      ],
      p.screenFill,
      p.ink,
      1.2,
    );
    // Near-side daylight opening (side windows)
    drawPolygon(
      ctx,
      [
        iso(trunkEnd + 0.04, v0 + W - 0.03, zBeltRear),
        iso(roofRear, v0 + W - cabInset, zRoof),
        iso(roofFront, v0 + W - cabInset, zRoof),
        iso(hoodBase - 0.02, v0 + W - 0.03, zBeltFront),
      ],
      p.screenFill,
      p.ink,
      1.2,
    );
    // Clean B-pillar divider
    const bp1 = iso(u0 + 0.96, v0 + W - 0.04, zBeltFront + 0.01);
    const bp2 = iso(u0 + 0.96, v0 + W - cabInset, zRoof);
    ctx.strokeStyle = p.lineStrong;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(bp1.x, bp1.y);
    ctx.lineTo(bp2.x, bp2.y);
    ctx.stroke();

    // 4. Mathematically true 3D-projected isometric wheels (flush with lower flank)
    drawIsoWheel(u0 + 0.44, v0 + W + 0.02, zFloor + 0.03, 0.17, 0.08);
    drawIsoWheel(u0 + 1.68, v0 + W + 0.02, zFloor + 0.03, 0.17, 0.08);

    // 5. Crisp minimalist headlight bar
    const hl1 = iso(noseTop + 0.01, v0 + W - 0.28, zNose - 0.03);
    const hl2 = iso(noseTop + 0.01, v0 + W - 0.09, zNose - 0.03);
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 1.8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(hl1.x, hl1.y);
    ctx.lineTo(hl2.x, hl2.y);
    ctx.stroke();
  }

  // ------------------------------------------------------------------
  // LAYER 4: Quiet Architectural Hardware Labels
  // ------------------------------------------------------------------
  ctx.font = '500 10px "Geist Mono", ui-monospace, monospace';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const tags: [string, Pt, number][] = [
    ["kompakt · e-ink", iso(-2.3, -2.55, 0.45), -20],
    ["desktop · gpui", iso(1.9, -1.05, 0), 15],
    ["heim · home node", iso(-1.6, 3.05, 0), 15],
    ["gnist · ble key", iso(2.05, 2.75, 0), 16],
  ];
  for (const [label, pt, dy] of tags) {
    const lx = Math.max(58, Math.min(w - 58, pt.x));
    const ly = Math.max(18, Math.min(h - 18, pt.y + dy));
    const tw = ctx.measureText(label).width;
    const pw = tw + 12;
    const ph = 18;
    ctx.save();
    ctx.fillStyle = p.dark ? "rgba(10, 10, 10, 0.84)" : "rgba(255, 255, 255, 0.88)";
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
