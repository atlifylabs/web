import { For, Show, createEffect, createSignal, onCleanup } from "solid-js";
import type { Product, ScreenshotItem } from "../lib/catalog";
import { LogoMark } from "./LogoMark";

interface AppPageProps {
  product: Product;
  onNavigate: (path: string) => void;
}

export function AppPage(props: AppPageProps) {
  const [lightbox, setLightbox] = createSignal<ScreenshotItem | null>(null);

  createEffect(() => {
    const active = lightbox();
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
    };
    window.addEventListener("keydown", onKey);
    onCleanup(() => window.removeEventListener("keydown", onKey));
  });

  return (
    <main class="mx-auto max-w-5xl px-6">
      {/* Breadcrumb & Hero */}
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

        <div class="mt-6 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div class="flex items-start gap-4">
            <LogoMark kind={props.product.slug} class="h-12 w-12 shrink-0" />
            <div>
              <div class="flex flex-wrap items-baseline gap-2.5">
                <h1 class="text-3xl font-semibold tracking-tight sm:text-4xl">
                  {props.product.name}
                </h1>
                <span class="font-mono text-sm text-[var(--fg-muted)]">
                  /{props.product.meaning}/
                </span>
                <span class="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-xs text-[var(--fg-secondary)]">
                  {props.product.license}
                </span>
              </div>
              <p class="mt-1 text-sm text-[var(--fg-muted)]">
                {props.product.category} · {props.product.platforms.join(" · ")}
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2.5">
            <a
              href={props.product.releasesUrl}
              target="_blank"
              rel="noreferrer"
              class="inline-flex h-9 items-center rounded-md bg-[var(--fg-primary)] px-4 text-xs font-medium text-[var(--bg-canvas)] transition-opacity hover:opacity-85"
            >
              Latest release ↗
            </a>
            <a
              href={props.product.repo}
              target="_blank"
              rel="noreferrer"
              class="inline-flex h-9 items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 text-xs font-medium text-[var(--fg-primary)] hover:border-[var(--border-strong)]"
            >
              Source on GitHub ↗
            </a>
          </div>
        </div>

        <p class="mt-6 max-w-3xl text-base leading-relaxed text-[var(--fg-secondary)]">
          {props.product.summary}
        </p>

        <Show when={props.product.licenseNote}>
          {(note) => (
            <p class="mt-4 max-w-3xl rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--fg-secondary)]">
              {note()}
            </p>
          )}
        </Show>

        {/* Optional Hero Demo Media */}
        <Show when={props.product.heroMedia}>
          {(media) => (
            <figure class="mt-10 overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 sm:p-4">
              <div class="flex justify-center">
                <img
                  src={media().src}
                  alt={media().alt}
                  loading="eager"
                  class={
                    media().kind === "phone"
                      ? "max-h-[460px] w-auto rounded border border-[var(--border-hairline)]"
                      : "w-full rounded border border-[var(--border-hairline)]"
                  }
                />
              </div>
              <figcaption class="mt-3 text-center font-mono text-xs text-[var(--fg-muted)]">
                {media().caption}
              </figcaption>
            </figure>
          )}
        </Show>
      </section>

      {/* Screenshot Galleries */}
      <Show when={props.product.screenshotGroups && props.product.screenshotGroups.length > 0}>
        <section class="border-b border-[var(--border-hairline)] py-14 sm:py-16">
          <div class="space-y-12">
            <For each={props.product.screenshotGroups}>
              {(group) => (
                <div>
                  <div class="flex flex-col justify-between gap-1 sm:flex-row sm:items-end">
                    <div>
                      <h2 class="text-xl font-semibold tracking-tight">{group.title}</h2>
                      <Show when={group.subtitle}>
                        {(sub) => (
                          <p class="mt-1 text-xs text-[var(--fg-muted)]">{sub()}</p>
                        )}
                      </Show>
                    </div>
                    <span class="font-mono text-[11px] text-[var(--fg-muted)]">
                      Click any screenshot to zoom
                    </span>
                  </div>

                  <div
                    class={
                      group.layout === "wide"
                        ? "mt-6 grid grid-cols-1 gap-4 md:grid-cols-2"
                        : "mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
                    }
                  >
                    <For each={group.items}>
                      {(shot) => (
                        <button
                          type="button"
                          onClick={() => setLightbox(shot)}
                          class="group flex flex-col overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-left transition-colors hover:border-[var(--border-strong)]"
                        >
                          <div class="flex flex-1 items-center justify-center bg-[var(--bg-canvas)] p-2">
                            <img
                              src={shot.src}
                              alt={shot.alt}
                              loading="lazy"
                              class="h-auto w-full rounded-sm object-contain"
                            />
                          </div>
                          <div class="border-t border-[var(--border-hairline)] px-3 py-2 font-mono text-[11px] text-[var(--fg-secondary)] group-hover:text-[var(--fg-primary)]">
                            {shot.label}
                          </div>
                        </button>
                      )}
                    </For>
                  </div>
                </div>
              )}
            </For>
          </div>
        </section>
      </Show>

      {/* Capabilities & Developer Quickstart */}
      <section class="grid grid-cols-1 gap-10 py-14 sm:py-16 md:grid-cols-12">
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
          <div class="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
            Developers
          </div>
          <h2 class="mt-1 text-xl font-semibold tracking-tight">
            {props.product.quickstartTitle}
          </h2>
          <pre class="mt-4 overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 font-mono text-xs leading-relaxed text-[var(--fg-primary)]">
            <code>{props.product.quickstartCode}</code>
          </pre>
          <p class="mt-3 text-xs text-[var(--fg-muted)]">
            Full architecture, protocol notes, and build instructions live in the{" "}
            <a
              href={props.product.repo}
              target="_blank"
              rel="noreferrer"
              class="underline hover:text-[var(--fg-primary)]"
            >
              GitHub README
            </a>
            .
          </p>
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
