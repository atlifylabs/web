import { DeviceFrame } from "@atlify/ui";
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
              {...CAPTURE_SIZE.desktop}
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
    const images = [preload(target.phone[theme])];
    if ("desktop" in target) images.push(preload(target.desktop[theme]));

    // Keep both composers in step. Discard pending work after a theme change or pause.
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

  const desktop = () => {
    const current = frame();
    return "desktop" in current ? current.desktop : undefined;
  };
  const draft = () => frame().label ? `draft “${frame().label}”` : "empty draft";
  const phoneShot = (): ScreenshotItem => ({
    image: frame().phone,
    label: `${props.name} on Kompakt`,
    alt: sync()
      ? `${props.name} on Kompakt, ${draft()}`
      : `${props.name} home screen, ${frame().label.toLowerCase()}`,
  });

  return (
    <figure ref={figure} class={sync() ? "mt-12" : "flex flex-col items-center md:col-span-5"}>
      <div class={sync() ? "grid items-center justify-items-center gap-6 sm:grid-cols-[minmax(0,1fr)_29%] sm:gap-8" : ""}>
        <Show when={desktop()}>
          {(pair) => (
            <Preview
              desktop
              eager
              shot={{
                image: pair(),
                label: `${props.name} Desktop`,
                alt: `${props.name} Desktop, ${draft()}`,
              }}
              theme={props.theme}
              onZoom={props.onZoom}
            />
          )}
        </Show>
        <Preview
          eager
          class={sync() ? "w-48 sm:w-full" : "w-60 sm:w-64"}
          shot={phoneShot()}
          theme={props.theme}
          onZoom={props.onZoom}
        />
      </div>
      <figcaption class="mt-5 flex items-center justify-center gap-3 font-mono text-xs leading-relaxed text-[var(--fg-secondary)]">
        <button
          type="button"
          aria-label={playing() ? "Pause demo" : "Play demo"}
          onClick={() => setPlaying((value) => !value)}
          class="inline-flex min-h-10 w-22 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-[var(--fg-primary)] hover:border-[var(--border-strong)]"
        >
          <Show when={playing()} fallback={<Play size={12} aria-hidden="true" />}>
            <Pause size={12} aria-hidden="true" />
          </Show>
          {playing() ? "Pause" : "Play"}
        </button>
        <span class={sync() ? "w-40" : "w-36"}>
          <span class="block text-[var(--fg-muted)]">{props.demo.caption}</span>
          <span aria-hidden="true" class="text-[var(--fg-primary)]">
            {frame().label || "Empty draft"}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}
