import { Badge, CodeBlock, LogoMark, useIsDark } from "@atlify/ui";
import { For, Show, createEffect, createSignal, onCleanup } from "solid-js";
import {
  GITHUB_ORG,
  type Product,
  type ScreenshotItem,
} from "../lib/catalog";
import { DemoPlayer, Preview } from "./ProductMedia";

interface AppPageProps {
  product: Product;
  onBack: (event: MouseEvent) => void;
}

export function AppPage(props: AppPageProps) {
  const isDark = useIsDark();
  const [lightbox, setLightbox] = createSignal<ScreenshotItem | null>(null);
  const [showMoreScreens, setShowMoreScreens] = createSignal(false);

  const theme = () => (isDark() ? "dark" : "light");

  createEffect(() => {
    // Reset expanded state when navigating between apps
    void props.product.slug;
    setShowMoreScreens(false);
    setLightbox(null);
  });

  const [fullSize, setFullSize] = createSignal(false);
  const [scaledDown, setScaledDown] = createSignal(false);

  const observeSize = (img: HTMLImageElement) => {
    const observer = new ResizeObserver(() => {
      if (!fullSize()) {
        setScaledDown(img.naturalWidth > img.clientWidth || img.naturalHeight > img.clientHeight);
      }
    });
    observer.observe(img);
    onCleanup(() => observer.disconnect());
  };

  let dialog!: HTMLDialogElement;
  createEffect(() => {
    if (lightbox()) {
      dialog.showModal();
    } else {
      dialog.close();
      setFullSize(false);
      setScaledDown(false);
    }
  });
  onCleanup(() => dialog.close());

  const isSplitPhoneHero = () => props.product.heroMedia?.kind === "phone";

  return (
    <main class="mx-auto max-w-5xl px-6">
      {/* Hero */}
      <section class="border-b border-[var(--border-hairline)] py-14 sm:py-20">
        <a
          href="/#apps"
          onClick={props.onBack}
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
                      ({props.product.meaning})
                    </span>
                  </div>
                  <div class="mt-2 flex flex-wrap items-center gap-2">
                    <Show when={props.product.latestRelease}>
                      {(rel) => (
                        <Show
                          when={props.product.releasesUrl}
                          fallback={<Badge>Latest · {rel().version}</Badge>}
                        >
                          {(relUrl) => (
                            <a
                              href={relUrl()}
                              target="_blank"
                              rel="noreferrer"
                              class="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--fg-primary)] transition-colors hover:border-[var(--border-strong)]"
                            >
                              <span class="h-1.5 w-1.5 rounded-full bg-[var(--accent-green)]" />
                              <span>Latest release · {rel().version}</span>
                            </a>
                          )}
                        </Show>
                      )}
                    </Show>
                    <Badge>{props.product.status}</Badge>
                    <Badge>{props.product.license}</Badge>
                    <span class="font-mono text-xs text-[var(--fg-muted)]">
                      {props.product.platforms.map(p => p.replaceAll(" ", "\u00a0")).join(" · ")}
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
                          class="inline-flex h-9 cursor-pointer items-center rounded-md bg-[var(--fg-primary)] px-4 text-xs font-medium text-[var(--bg-canvas)] transition-opacity hover:opacity-85"
                        >
                          {props.product.latestRelease
                            ? "Downloads ↗"
                            : "Latest release ↗"}
                        </a>
                      )}
                    </Show>
                    <a
                      href={repoUrl()}
                      target="_blank"
                      rel="noreferrer"
                      class="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 text-xs font-medium text-[var(--fg-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]"
                    >
                      Source code ↗
                    </a>
                    <Show when={props.product.compatibility}>
                      {(info) => (
                        <a
                          href={`${repoUrl()}#${info().section}`}
                          target="_blank"
                          rel="noreferrer"
                          class="text-xs font-medium text-[var(--fg-secondary)] underline underline-offset-4 hover:text-[var(--fg-primary)]"
                        >
                          {info().label} ↗
                        </a>
                      )}
                    </Show>
                  </>
                )}
              </Show>
            </div>

            <Show when={props.product.installer}>
              {(url) => (
                <div class="mt-6 max-w-xl" data-install>
                  <CodeBlock
                    code={`curl -fsSL ${url()} | bash`}
                    label={props.product.slug === "heim" ? "Linux x86_64 and ARM64 · Apple Silicon" : "Linux x86_64 · Apple Silicon"}
                  />
                  <div class="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--fg-muted)]">
                    <span>Installs for your user · SHA-256 checked</span>
                    <a class="underline underline-offset-4 hover:text-[var(--fg-primary)]" href={url()} target="_blank" rel="noreferrer">
                      Review script ↗
                    </a>
                  </div>
                  <Show when={props.product.installNote}>
                    {(note) => <p class="mt-3 text-xs leading-relaxed text-[var(--fg-secondary)]">{note()}</p>}
                  </Show>
                </div>
              )}
            </Show>

            <Show when={props.product.licenseNote}>
              {(note) => (
                <p class="mt-5 max-w-2xl rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--fg-secondary)]">
                  {note()}
                </p>
              )}
            </Show>
          </div>

          <Show when={props.product.heroMedia} keyed>
            {(demo) => (
              <DemoPlayer
                name={props.product.name}
                demo={demo}
                theme={theme()}
                paused={!!lightbox()}
                onZoom={setLightbox}
              />
            )}
          </Show>
        </div>
      </section>

      <Show when={props.product.desktopShowcase}>
        {(shot) => (
          <section class="border-b border-[var(--border-hairline)] py-16 sm:py-20">
            <div class="max-w-2xl">
              <div class="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                Desktop Client
              </div>
              <h2 class="mt-1 text-2xl font-semibold tracking-tight">
                {shot().title}
              </h2>
              <p class="mt-1.5 text-sm leading-relaxed text-[var(--fg-secondary)]">
                {shot().caption}
              </p>
            </div>
            <div class="mt-8">
              <Preview desktop shot={shot()} theme={theme()} onZoom={setLightbox} />
            </div>
          </section>
        )}
      </Show>

      {/* Editorial Wide Spotlights */}
      <Show when={props.product.spotlights && props.product.spotlights.length > 0}>
        <section class="border-b border-[var(--border-hairline)] py-16 sm:py-20">
          <div class="grid grid-cols-1 gap-8 md:grid-cols-2">
            <For each={props.product.spotlights}>
              {(spot) => (
                <article class="flex flex-col">
                  <Preview desktop shot={spot.shot} theme={theme()} onZoom={setLightbox} />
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
                    <Preview
                      shot={shot}
                      theme={theme()}
                      class="w-56 sm:w-full sm:max-w-[230px]"
                      onZoom={setLightbox}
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
                  aria-expanded={showMoreScreens()}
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
                          <Preview
                            shot={shot}
                            theme={theme()}
                            class="w-full max-w-[180px]"
                            onZoom={setLightbox}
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
        <div class="md:col-span-6">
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

        <div class="md:col-span-6">
          <Show
            when={props.product.quickstartCode}
            fallback={
              <div>
                <div class="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                  Status
                </div>
                <h2 class="mt-1 text-xl font-semibold tracking-tight">
                  {props.product.status}
                </h2>
                <div class="mt-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 text-xs leading-relaxed text-[var(--fg-secondary)]">
                  <p>
                    {props.product.name} is a proposed project. Features and target platforms may change before release.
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
                <details open={!props.product.installer} class="group mt-2">
                  <summary class="mb-3 cursor-pointer text-sm font-medium">
                    {props.product.quickstartTitle}
                  </summary>
                  <CodeBlock code={code()} label={props.product.slug} />
                </details>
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
                        project README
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
      <dialog
        ref={dialog}
        aria-label={lightbox()?.label ?? "Screenshot"}
        onCancel={() => setLightbox(null)}
        onClick={() => setLightbox(null)}
        class="m-auto max-h-[96dvh] max-w-[96vw] overflow-auto rounded-lg bg-transparent text-[var(--fg-primary)] backdrop:bg-black/80"
      >
        <Show when={lightbox()}>
          {(active) => (
            <div
              onClick={(e) => e.stopPropagation()}
              class="relative max-w-[min(96vw,64rem)] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-3"
            >
              <div class="mb-2 flex items-center gap-2 font-mono text-xs text-[var(--fg-secondary)]">
                <span class="mr-auto min-w-0 truncate">{active().label}</span>
                <Show when={scaledDown() || fullSize()}>
                  <button
                    type="button"
                    onClick={() => setFullSize((value) => !value)}
                    class="h-9 shrink-0 cursor-pointer rounded border border-[var(--border-hairline)] px-3 hover:text-[var(--fg-primary)]"
                  >
                    {fullSize() ? "Fit" : "Full size"}
                  </button>
                </Show>
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  class="h-9 shrink-0 cursor-pointer rounded border border-[var(--border-hairline)] px-3 hover:text-[var(--fg-primary)]"
                >
                  Close
                </button>
              </div>
              <div class="max-h-[calc(96dvh-5rem)] overflow-auto overscroll-contain rounded">
                <Show when={active().image[theme()]} keyed>
                  {(src) => (
                    <img
                      ref={observeSize}
                      src={src}
                      alt={active().alt}
                      class={fullSize() ? "max-w-none" : "max-h-[calc(96dvh-5rem)] max-w-full object-contain"}
                    />
                  )}
                </Show>
              </div>
            </div>
          )}
        </Show>
      </dialog>
    </main>
  );
}
