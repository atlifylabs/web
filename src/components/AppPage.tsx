import {
  Badge,
  CodeBlock,
  DeviceFrame,
  LogoMark,
  SegmentedControl,
} from "@atlify/ui";
import { For, Show, createEffect, createSignal, onCleanup } from "solid-js";
import {
  GITHUB_ORG,
  type PairedThemeScreenshot,
  type Product,
  type ScreenshotItem,
} from "../lib/catalog";

interface AppPageProps {
  product: Product;
  onNavigate: (path: string) => void;
}

type CompareView = "compare" | "light" | "dark";

function ThemeComparison(props: {
  pair: PairedThemeScreenshot;
  onZoom: (shot: ScreenshotItem) => void;
}) {
  const [view, setView] = createSignal<CompareView>("compare");
  const [splitPct, setSplitPct] = createSignal(50);

  return (
    <section class="border-b border-[var(--border-hairline)] py-16 sm:py-20">
      <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div class="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
            Appearance
          </div>
          <h2 class="mt-1 text-2xl font-semibold tracking-tight">{props.pair.title}</h2>
          <p class="mt-1.5 max-w-xl text-sm text-[var(--fg-secondary)]">
            {props.pair.subtitle}
          </p>
        </div>

        <SegmentedControl
          ariaLabel="Desktop theme preview"
          value={view()}
          onChange={setView}
          options={[
            { value: "compare", label: "Compare" },
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
          ]}
        />
      </div>

      <div class="mt-8">
        <Show when={view() === "compare"}>
          <div class="relative overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] select-none">
            <img
              src={props.pair.dark.src}
              alt={props.pair.dark.alt}
              class="block h-auto w-full"
            />
            <div
              class="pointer-events-none absolute inset-0 overflow-hidden"
              style={{ "clip-path": `inset(0 ${100 - splitPct()}% 0 0)` }}
            >
              <img
                src={props.pair.light.src}
                alt={props.pair.light.alt}
                class="block h-auto w-full"
              />
            </div>

            {/* Subtle labels */}
            <span class="pointer-events-none absolute top-3 left-3 rounded bg-white/90 px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-900 shadow-xs">
              Light
            </span>
            <span class="pointer-events-none absolute top-3 right-3 rounded bg-zinc-950/90 px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-100 shadow-xs">
              Dark
            </span>

            {/* Vertical divider line & handle */}
            <div
              class="pointer-events-none absolute inset-y-0 w-px bg-white/80 shadow-[0_0_0_1px_rgba(0,0,0,0.35)]"
              style={{ left: `${splitPct()}%` }}
            >
              <div class="absolute top-1/2 left-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-zinc-300 bg-white font-mono text-[10px] font-semibold text-zinc-900 shadow-md">
                ↔
              </div>
            </div>

            {/* Accessible full-area range slider */}
            <input
              type="range"
              min={5}
              max={95}
              value={splitPct()}
              aria-label="Compare Light and Dark mode"
              onInput={(e) => setSplitPct(Number(e.currentTarget.value))}
              class="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
            />
          </div>
        </Show>

        <Show when={view() === "light"}>
          <button
            type="button"
            onClick={() => props.onZoom(props.pair.light)}
            class="block w-full overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-left transition-colors hover:border-[var(--border-strong)]"
          >
            <img
              src={props.pair.light.src}
              alt={props.pair.light.alt}
              class="block h-auto w-full"
            />
          </button>
        </Show>

        <Show when={view() === "dark"}>
          <button
            type="button"
            onClick={() => props.onZoom(props.pair.dark)}
            class="block w-full overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-left transition-colors hover:border-[var(--border-strong)]"
          >
            <img
              src={props.pair.dark.src}
              alt={props.pair.dark.alt}
              class="block h-auto w-full"
            />
          </button>
        </Show>
      </div>
    </section>
  );
}

export function AppPage(props: AppPageProps) {
  const [lightbox, setLightbox] = createSignal<ScreenshotItem | null>(null);
  const [showMoreScreens, setShowMoreScreens] = createSignal(false);

  createEffect(() => {
    // Reset expanded state when navigating between apps
    void props.product.slug;
    setShowMoreScreens(false);
  });

  createEffect(() => {
    const active = lightbox();
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
    };
    window.addEventListener("keydown", onKey);
    onCleanup(() => window.removeEventListener("keydown", onKey));
  });

  const isSplitPhoneHero = () => props.product.heroMedia?.kind === "phone";

  return (
    <main class="mx-auto max-w-5xl px-6">
      {/* Hero */}
      <section class="border-b border-[var(--border-hairline)] py-14 sm:py-20">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            props.onNavigate("/");
          }}
          class="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--fg-muted)] hover:text-[var(--fg-primary)]"
        >
          <span aria-hidden="true">←</span>
          <span>All Atlify apps</span>
        </a>

        <div
          class={
            isSplitPhoneHero()
              ? "mt-8 grid grid-cols-1 items-center gap-10 md:grid-cols-12"
              : "mt-8"
          }
        >
          <div class={isSplitPhoneHero() ? "md:col-span-7" : ""}>
            <div class="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div class="flex items-start gap-4">
                <LogoMark kind={props.product.slug} class="h-12 w-12 shrink-0" />
                <div>
                  <div class="flex flex-wrap items-baseline gap-2.5">
                    <h1 class="text-3xl font-semibold tracking-tight sm:text-4xl">
                      {props.product.name}
                    </h1>
                    <span class="font-mono text-sm text-[var(--fg-muted)]">
                      {props.product.meaning}
                    </span>
                  </div>
                  <div class="mt-2 flex flex-wrap items-center gap-2">
                    <Badge>{props.product.wave}</Badge>
                    <Badge>{props.product.license}</Badge>
                    <span class="font-mono text-xs text-[var(--fg-muted)]">
                      {props.product.platforms.join(" · ")}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <p class="mt-6 max-w-2xl text-base leading-relaxed text-[var(--fg-secondary)]">
              {props.product.summary}
            </p>

            <div class="mt-7 flex flex-wrap items-center gap-2.5">
              <Show
                when={props.product.repo}
                fallback={
                  <a
                    href={`https://github.com/${GITHUB_ORG}/standards/blob/main/ROADMAP.md`}
                    target="_blank"
                    rel="noreferrer"
                    class="inline-flex h-9 items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 text-xs font-medium text-[var(--fg-primary)] hover:border-[var(--border-strong)]"
                  >
                    View in ROADMAP.md ↗
                  </a>
                }
              >
                {(repoUrl) => (
                  <>
                    <Show when={props.product.releasesUrl}>
                      {(relUrl) => (
                        <a
                          href={relUrl()}
                          target="_blank"
                          rel="noreferrer"
                          class="inline-flex h-9 items-center rounded-md bg-[var(--fg-primary)] px-4 text-xs font-medium text-[var(--bg-canvas)] transition-opacity hover:opacity-85"
                        >
                          Latest release ↗
                        </a>
                      )}
                    </Show>
                    <a
                      href={repoUrl()}
                      target="_blank"
                      rel="noreferrer"
                      class="inline-flex h-9 items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 text-xs font-medium text-[var(--fg-primary)] hover:border-[var(--border-strong)]"
                    >
                      Source on GitHub ↗
                    </a>
                  </>
                )}
              </Show>
            </div>

            <Show when={props.product.licenseNote}>
              {(note) => (
                <p class="mt-5 max-w-2xl rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--fg-secondary)]">
                  {note()}
                </p>
              )}
            </Show>
          </div>

          {/* Phone-Split Hero (e.g. Gnist live E-Ink demo) */}
          <Show when={isSplitPhoneHero() && props.product.heroMedia}>
            {(media) => (
              <figure class="flex flex-col items-center md:col-span-5">
                <DeviceFrame
                  src={media().src}
                  alt={media().alt}
                  eager
                  class="w-60 sm:w-64"
                  onClick={() =>
                    setLightbox({
                      src: media().src,
                      label: props.product.name,
                      alt: media().alt,
                    })
                  }
                />
                <figcaption class="mt-3 max-w-xs text-center font-mono text-[11px] leading-relaxed text-[var(--fg-muted)]">
                  {media().caption}
                </figcaption>
              </figure>
            )}
          </Show>
        </div>

        {/* Wide Hero Media (e.g. Skriv live CRDT draft sync) */}
        <Show when={!isSplitPhoneHero() && props.product.heroMedia}>
          {(media) => (
            <figure class="mt-12">
              <div class="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2 sm:p-3">
                <img
                  src={media().src}
                  alt={media().alt}
                  loading="eager"
                  class="block w-full rounded-lg border border-[var(--border-hairline)]"
                />
              </div>
              <figcaption class="mt-3 text-center font-mono text-xs text-[var(--fg-muted)]">
                {media().caption}
              </figcaption>
            </figure>
          )}
        </Show>
      </section>

      {/* Paired Light vs Dark Desktop Showcase */}
      <Show when={props.product.pairedShowcase}>
        {(pair) => <ThemeComparison pair={pair()} onZoom={setLightbox} />}
      </Show>

      {/* Editorial Wide Spotlights */}
      <Show when={props.product.spotlights && props.product.spotlights.length > 0}>
        <section class="border-b border-[var(--border-hairline)] py-16 sm:py-20">
          <div class="grid grid-cols-1 gap-8 md:grid-cols-2">
            <For each={props.product.spotlights}>
              {(spot) => (
                <article class="flex flex-col">
                  <button
                    type="button"
                    onClick={() => setLightbox(spot.shot)}
                    class="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] transition-colors hover:border-[var(--border-strong)]"
                  >
                    <img
                      src={spot.shot.src}
                      alt={spot.shot.alt}
                      loading="lazy"
                      class="block h-auto w-full"
                    />
                  </button>
                  <h3 class="mt-4 text-base font-semibold tracking-tight">{spot.title}</h3>
                  <p class="mt-1.5 text-sm leading-relaxed text-[var(--fg-secondary)]">
                    {spot.description}
                  </p>
                </article>
              )}
            </For>
          </div>
        </section>
      </Show>

      {/* Curated E-Ink Device Showcase (3 focal screens + optional expand) */}
      <Show when={props.product.deviceShowcase}>
        {(showcase) => (
          <section class="border-b border-[var(--border-hairline)] py-16 sm:py-20">
            <div class="max-w-2xl">
              <div class="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                E-Ink Hardware
              </div>
              <h2 class="mt-1 text-2xl font-semibold tracking-tight">{showcase().title}</h2>
              <p class="mt-1.5 text-sm leading-relaxed text-[var(--fg-secondary)]">
                {showcase().subtitle}
              </p>
            </div>

            <div class="mt-10 grid grid-cols-1 gap-10 sm:grid-cols-3">
              <For each={showcase().featured}>
                {(shot) => (
                  <figure class="flex flex-col items-center text-center">
                    <DeviceFrame
                      src={shot.src}
                      alt={shot.alt}
                      class="w-56 sm:w-full sm:max-w-[230px]"
                      onClick={() => setLightbox(shot)}
                    />
                    <figcaption class="mt-4 max-w-[230px]">
                      <div class="text-sm font-medium">{shot.label}</div>
                      <Show when={shot.caption}>
                        {(cap) => (
                          <p class="mt-1 text-xs leading-relaxed text-[var(--fg-muted)]">
                            {cap()}
                          </p>
                        )}
                      </Show>
                    </figcaption>
                  </figure>
                )}
              </For>
            </div>

            <Show when={showcase().extra && showcase().extra!.length > 0}>
              <div class="mt-12 text-center">
                <button
                  type="button"
                  onClick={() => setShowMoreScreens((v) => !v)}
                  class="inline-flex items-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 font-mono text-xs text-[var(--fg-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg-primary)]"
                >
                  <span>
                    {showMoreScreens()
                      ? "Hide additional screens"
                      : `View ${showcase().extra!.length} more screens`}
                  </span>
                </button>

                <Show when={showMoreScreens()}>
                  <div class="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4">
                    <For each={showcase().extra}>
                      {(shot) => (
                        <figure class="flex flex-col items-center text-center">
                          <DeviceFrame
                            src={shot.src}
                            alt={shot.alt}
                            class="w-full max-w-[180px]"
                            onClick={() => setLightbox(shot)}
                          />
                          <figcaption class="mt-2.5 font-mono text-[11px] text-[var(--fg-secondary)]">
                            {shot.label}
                          </figcaption>
                        </figure>
                      )}
                    </For>
                  </div>
                </Show>
              </div>
            </Show>
          </section>
        )}
      </Show>

      {/* Capabilities & Developer Quickstart */}
      <section class="grid grid-cols-1 gap-10 py-16 sm:py-20 md:grid-cols-12">
        <div class="md:col-span-7">
          <div class="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
            Overview
          </div>
          <h2 class="mt-1 text-xl font-semibold tracking-tight">How {props.product.name} works</h2>
          <ul class="mt-5 space-y-3 text-sm leading-relaxed text-[var(--fg-secondary)]">
            <For each={props.product.highlights}>
              {(item) => (
                <li class="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--fg-primary)]"
                  />
                  <span>{item}</span>
                </li>
              )}
            </For>
          </ul>
        </div>

        <div class="md:col-span-5">
          <Show
            when={props.product.quickstartCode}
            fallback={
              <div>
                <div class="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                  Roadmap Status
                </div>
                <h2 class="mt-1 text-xl font-semibold tracking-tight">
                  {props.product.wave} ({props.product.status})
                </h2>
                <div class="mt-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 text-xs leading-relaxed text-[var(--fg-secondary)]">
                  <p>
                    {props.product.name} is planned for {props.product.wave} and will share the
                    Atlify Rust SDK, Android Compose library, Apple SwiftUI kit, and optional Heim
                    home-node replication.
                  </p>
                  <p class="mt-3">
                    Track design progress in{" "}
                    <a
                      href={`https://github.com/${GITHUB_ORG}/standards/blob/main/ROADMAP.md`}
                      target="_blank"
                      rel="noreferrer"
                      class="underline hover:text-[var(--fg-primary)]"
                    >
                      atlifylabs/standards/ROADMAP.md
                    </a>
                    .
                  </p>
                </div>
              </div>
            }
          >
            {(code) => (
              <div>
                <div class="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                  Developers
                </div>
                <h2 class="mt-1 mb-4 text-xl font-semibold tracking-tight">
                  {props.product.quickstartTitle}
                </h2>
                <CodeBlock code={code()} label={props.product.slug} />
                <Show when={props.product.repo}>
                  {(repoUrl) => (
                    <p class="mt-3 text-xs text-[var(--fg-muted)]">
                      Full architecture, protocol notes, and build instructions live in the{" "}
                      <a
                        href={repoUrl()}
                        target="_blank"
                        rel="noreferrer"
                        class="underline hover:text-[var(--fg-primary)]"
                      >
                        GitHub README
                      </a>
                      .
                    </p>
                  )}
                </Show>
              </div>
            )}
          </Show>
        </div>
      </section>

      {/* Lightbox */}
      <Show when={lightbox()}>
        {(active) => (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={active().label}
            onClick={() => setLightbox(null)}
            class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              class="relative max-h-[92vh] max-w-5xl overflow-hidden rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-3"
            >
              <div class="mb-2 flex items-center justify-between gap-4 px-1">
                <span class="font-mono text-xs text-[var(--fg-secondary)]">
                  {active().label}
                </span>
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  class="rounded border border-[var(--border-hairline)] px-2 py-0.5 font-mono text-xs text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]"
                >
                  Close (Esc)
                </button>
              </div>
              <img
                src={active().src}
                alt={active().alt}
                class="max-h-[82vh] w-auto rounded object-contain"
              />
            </div>
          </div>
        )}
      </Show>
    </main>
  );
}
