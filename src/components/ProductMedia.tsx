import { DeviceFrame } from "@atlify/ui";
import ChevronLeft from "lucide-solid/icons/chevron-left";
import ChevronRight from "lucide-solid/icons/chevron-right";
import Pause from "lucide-solid/icons/pause";
import Play from "lucide-solid/icons/play";
import { Show, createEffect, createSignal, onCleanup, onMount } from "solid-js";
import { CAPTURE_SIZE, type MediaPair, type ProductDemo, type ScreenshotItem } from "../lib/catalog";

interface MediaProps {
  theme: keyof MediaPair;
  onZoom: (shot: ScreenshotItem) => void;
}

export function Preview(props: MediaProps & {
  shot: ScreenshotItem;
  desktop?: boolean;
  eager?: boolean;
  class?: string;
}) {
  const src = () => props.shot.image[props.theme];
  const zoom = () => props.onZoom(props.shot);
  return (
    <Show
      when={props.desktop}
      fallback={
        <DeviceFrame
          src={src()}
          alt={props.shot.alt}
          onClick={zoom}
          {...CAPTURE_SIZE.phone}
          eager={props.eager}
          class={props.class}
        />
      }
    >
      <button
        type="button"
        onClick={zoom}
        class="block w-full cursor-zoom-in overflow-hidden rounded-xl bg-[var(--bg-surface)] text-left ring-1 ring-black/8 shadow-[0_10px_34px_rgba(0,0,0,0.06)] transition-shadow hover:shadow-[0_14px_40px_rgba(0,0,0,0.1)] dark:ring-white/10 dark:shadow-[0_16px_48px_rgba(0,0,0,0.5)]"
      >
        {/* Retire the previous theme immediately even on a slow connection. */}
        <Show when={src()} keyed>
          {(url) => (
            <img
              src={url}
              alt={props.shot.alt}
              {...CAPTURE_SIZE[props.shot.surface ?? "desktop"]}
              loading={props.eager ? "eager" : "lazy"}
              class="block h-auto w-full"
            />
          )}
        </Show>
      </button>
    </Show>
  );
}

function preload(src: string) {
  const image = new Image();
  image.src = src;
  return image.decode();
}

export function DemoPlayer(props: MediaProps & {
  name: string;
  demo: ProductDemo;
  paused: boolean;
}) {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const [playing, setPlaying] = createSignal(!motion.matches);
  const [visible, setVisible] = createSignal(false);
  const [index, setIndex] = createSignal(0);
  const frame = () => props.demo.frames[index()];
  const sync = () => props.demo.kind === "sync";
  let figure!: HTMLElement;

  const step = (offset: number) => {
    setPlaying(false);
    const count = props.demo.frames.length;
    setIndex((current) => (current + count + offset) % count);
  };

  onMount(() => {
    let inView = false;
    const update = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    observer.observe(figure);
    const stopMotion = () => {
      if (motion.matches) {
        setPlaying(false);
        setIndex(0);
      }
    };
    document.addEventListener("visibilitychange", update);
    motion.addEventListener("change", stopMotion);
    onCleanup(() => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      motion.removeEventListener("change", stopMotion);
    });
  });

  createEffect(() => {
    if (!playing() || !visible() || props.paused) return;
    const next = (index() + 1) % props.demo.frames.length;
    const target = props.demo.frames[next];
    const theme = props.theme;
    const images: Promise<void>[] = [];
    if ("phone" in target) images.push(preload(target.phone[theme]));
    if ("desktop" in target) images.push(preload(target.desktop[theme]));

    // Load all screens for a frame together. Discard pending work after a theme change or pause.
    let cancelled = false;
    let timer: number;
    const duration = frame().duration;
    const delay = new Promise<void>((resolve) => {
      timer = window.setTimeout(resolve, duration);
    });
    Promise.all([...images, delay]).then(
      () => { if (!cancelled) setIndex(next); },
      () => { if (!cancelled) setPlaying(false); },
    );
    onCleanup(() => {
      cancelled = true;
      clearTimeout(timer);
    });
  });

  const shot = (surface: "desktop" | "phone"): ScreenshotItem | undefined => {
    const current = frame();
    const image = surface === "desktop"
      ? "desktop" in current && current.desktop
      : "phone" in current && current.phone;
    if (!image) return;
    const label = surface === "desktop" ? `${props.name} Desktop` : `${props.name} on an E-Ink phone`;
    return { image, label, alt: `${label}, ${props.demo.caption}, ${current.label}` };
  };

  return (
    <figure ref={figure} class={props.demo.kind === "phone" ? "flex flex-col items-center md:col-span-5" : "mt-12"}>
      <div class={sync() ? "grid items-center justify-items-center gap-6 sm:grid-cols-[minmax(0,1fr)_29%] sm:gap-8" : ""}>
        <Show when={shot("desktop")}>
          {(item) => (
            <Preview desktop eager shot={item()} theme={props.theme} onZoom={props.onZoom} />
          )}
        </Show>
        <Show when={shot("phone")}>
          {(item) => (
            <Preview
              eager
              class={sync() ? "w-48 sm:w-full" : "w-60 sm:w-64"}
              shot={item()}
              theme={props.theme}
              onZoom={props.onZoom}
            />
          )}
        </Show>
      </div>
      <figcaption class="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-mono text-xs leading-relaxed">
        <div class="flex items-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <button
            type="button"
            aria-label="Previous demo step"
            onClick={() => step(-1)}
            class="grid size-10 cursor-pointer place-items-center rounded-full text-[var(--fg-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--fg-primary)]"
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={playing() ? "Pause demo" : "Play demo"}
            onClick={() => setPlaying((value) => !value)}
            class="inline-flex h-10 w-18 cursor-pointer items-center justify-center gap-2 rounded-full text-[var(--fg-primary)] hover:bg-[var(--bg-surface-hover)]"
          >
            <Show when={playing()} fallback={<Play size={12} aria-hidden="true" />}>
              <Pause size={12} aria-hidden="true" />
            </Show>
            {playing() ? "Pause" : "Play"}
          </button>
          <button
            type="button"
            aria-label="Next demo step"
            onClick={() => step(1)}
            class="grid size-10 cursor-pointer place-items-center rounded-full text-[var(--fg-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--fg-primary)]"
          >
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
        <span
          class={props.demo.kind === "phone" ? "w-full text-center" : "w-52 text-center sm:text-left"}
          aria-live={playing() ? "off" : "polite"}
          aria-atomic="true"
        >
          <span class="block text-[var(--fg-muted)]">{props.demo.caption} · {index() + 1}/{props.demo.frames.length}</span>
          <span class="text-[var(--fg-primary)]">{frame().label}</span>
        </span>
      </figcaption>
    </figure>
  );
}
