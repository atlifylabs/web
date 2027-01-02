import { LogoMark, ThemeToggle } from "@atlify/ui";
import AtSign from "lucide-solid/icons/at-sign";
import CodeXml from "lucide-solid/icons/code-xml";
import {
  For,
  Match,
  Switch,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
} from "solid-js";
import { AppPage } from "./components/AppPage";
import { HeroVisualization } from "./components/HeroVisualization";
import { StatusPage } from "./components/StatusPage";
import {
  FUTURE_PRODUCTS,
  GITHUB_ORG,
  PLATFORM_REPOS,
  PRODUCT_BY_SLUG,
  WAVE_1_PRODUCTS,
  type ProductSlug,
} from "./lib/catalog";

const PRINCIPLES = [
  [
    "Offline-first",
    "Write a draft, listen to downloaded music or update a board while offline.",
  ],
  [
    "Atlify network",
    "Devices sync peer to peer. Relays carry encrypted traffic when a direct connection fails.",
  ],
  [
    "Optional home node",
    "Run Heim on your own hardware to store encrypted data from compatible clients.",
  ],
  [
    "Open and verifiable",
    "Inspect the source and check each download against its published SHA-256 checksum.",
  ],
] as const;

function normalizePath(raw: string): string {
  const trimmed = raw.replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed;
}

export default function App() {
  const [pathname, setPathname] = createSignal(
    normalizePath(window.location.pathname),
  );

  const [menuOpen, setMenuOpen] = createSignal(false);
  let menuButton!: HTMLButtonElement;
  let header!: HTMLElement;
  createEffect(() => {
    if (!menuOpen()) return;
    const dismiss = (event: Event) => {
      if (!header.contains(event.target as Node)) setMenuOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButton.focus();
      }
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", escape);
    onCleanup(() => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", escape);
    });
  });

  const navigate = (path: string) => {
    setMenuOpen(false);
    const next = normalizePath(path);
    if (next !== pathname() || window.location.hash) {
      window.history.pushState({}, "", next);
      setPathname(next);
    }
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  createEffect(() => {
    const onPop = () => {
      setMenuOpen(false);
      setPathname(normalizePath(window.location.pathname));
    };
    window.addEventListener("popstate", onPop);
    onCleanup(() => window.removeEventListener("popstate", onPop));
  });

  const isStatusPage = createMemo(() => pathname() === "/status");

  const activeProduct = createMemo(() => {
    const slug = pathname().slice(1) as ProductSlug;
    return Object.hasOwn(PRODUCT_BY_SLUG, slug) ? PRODUCT_BY_SLUG[slug] : null;
  });

  createEffect(() => {
    if (isStatusPage()) {
      document.title = "Status | Atlify";
      return;
    }
    const product = activeProduct();
    document.title = product ? `${product.name} | Atlify` : "Atlify";
  });

  // Let the browser open a new tab or window for modified clicks.
  const isPlainClick = (e: MouseEvent) =>
    e.button === 0 && !e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey;

  const goToPage = (path: string) => (e: MouseEvent) => {
    if (!isPlainClick(e)) return;
    e.preventDefault();
    navigate(path);
  };

  const goHomeSection = (hash: string) => (e: MouseEvent) => {
    if (!isPlainClick(e)) return;
    setMenuOpen(false);
    if (pathname() !== "/") {
      e.preventDefault();
      window.history.pushState({}, "", `/${hash}`);
      setPathname("/");
      requestAnimationFrame(() => {
        const el = document.querySelector(hash);
        el?.scrollIntoView();
      });
    }
  };

  return (
    <div class="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--fg-primary)]">
      {/* Top Navigation */}
      <header ref={header} class="sticky top-0 z-20 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/90 backdrop-blur-sm">
        <div class="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <a
            href="/"
            onClick={goToPage("/")}
            class="flex items-center gap-2.5"
          >
            <LogoMark kind="atlify" class="h-6 w-6" />
            <span class="text-sm font-semibold tracking-tight">Atlify</span>
          </a>

          <button
            ref={menuButton}
            type="button"
            aria-label="Navigation"
            aria-controls="site-nav"
            aria-expanded={menuOpen()}
            onClick={() => setMenuOpen(!menuOpen())}
            class="order-last ml-1 inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-md md:hidden"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="h-5 w-5" aria-hidden="true">
              <path d={menuOpen() ? "M5 5l14 14M19 5 5 19" : "M3 6h18M3 12h18M3 18h18"} />
            </svg>
          </button>
          <nav id="site-nav" aria-label="Primary"
            class={`${menuOpen() ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-6 py-2 text-sm text-[var(--fg-secondary)] md:static md:flex md:flex-row md:items-center md:gap-6 md:border-0 md:bg-transparent md:p-0`}
          >
            <a
              href="/#apps"
              onClick={goHomeSection("#apps")}
              class="hover:text-[var(--fg-primary)]"
            >
              Apps
            </a>
            <a
              href="/#platform"
              onClick={goHomeSection("#platform")}
              class="hover:text-[var(--fg-primary)]"
            >
              Platform
            </a>
            <a
              href="/#roadmap"
              onClick={goHomeSection("#roadmap")}
              class="hover:text-[var(--fg-primary)]"
            >
              Roadmap
            </a>
            <a
              href="/status"
              aria-current={isStatusPage() ? "page" : undefined}
              onClick={goToPage("/status")}
              class={`inline-flex items-center gap-1.5 hover:text-[var(--fg-primary)] ${
                isStatusPage() ? "font-medium text-[var(--fg-primary)]" : ""
              }`}
            >
              <span>Status</span>
            </a>
          </nav>

          <div class="ml-auto flex items-center gap-2 md:ml-0">
            <ThemeToggle />
            <a
              href="https://x.com/atlify"
              target="_blank"
              rel="noreferrer"
              aria-label="Follow @atlify"
              title="Follow @atlify"
              class="hidden h-8 w-8 items-center sm:inline-flex justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--fg-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg-primary)]"
            >
              <AtSign class="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href={`https://github.com/${GITHUB_ORG}`}
              target="_blank"
              rel="noreferrer"
              class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--fg-secondary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--fg-primary)]"
            >
              <CodeXml class="h-3.5 w-3.5" aria-hidden="true" />
              <span class="sr-only sm:not-sr-only">Source</span>
            </a>
          </div>
        </div>
      </header>

      <div class="flex-1">
      <Switch
        fallback={
          <main class="mx-auto max-w-5xl px-6">
            {/* Hero */}
            <section class="border-b border-[var(--border-hairline)] py-16 sm:py-24">
              <div class="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
                <div class="lg:col-span-6">
                  <div class="mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 font-mono text-xs text-[var(--fg-secondary)]">
                    <span>Open source · Offline-first · Peer-to-peer</span>
                  </div>

                  <h1 class="text-[clamp(1.75rem,9vw,2.25rem)] font-semibold leading-tight tracking-tight text-balance sm:text-5xl">
                    The interconnected OS for humans.
                  </h1>

                  <p class="mt-5 max-w-xl text-base leading-relaxed text-[var(--fg-secondary)]">
                    Start a message on your E-Ink phone and finish it on your computer.
                    Pick up a podcast where you paused or share a board with your team.
                    Skriv, Lytt and Tavle sync directly between your devices.
                  </p>

                  <div class="mt-8 flex flex-wrap items-center gap-3">
                    <a
                      href="#apps"
                      class="inline-flex h-10 cursor-pointer items-center rounded-md bg-[var(--fg-primary)] px-4 text-sm font-medium text-[var(--bg-canvas)] transition-opacity hover:opacity-85"
                    >
                      Explore the apps
                    </a>
                    <a
                      href={`https://github.com/${GITHUB_ORG}/standards`}
                      target="_blank"
                      rel="noreferrer"
                      class="inline-flex h-10 cursor-pointer items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--fg-primary)] hover:border-[var(--border-strong)]"
                    >
                      Standards &amp; RFCs
                    </a>
                    <a
                      href="/status"
                      onClick={goToPage("/status")}
                      class="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md border border-[var(--border-hairline)] px-4 font-mono text-xs text-[var(--fg-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--fg-primary)]"
                    >
                      <span>Relay status</span>
                    </a>
                  </div>
                </div>

                <div class="lg:col-span-6">
                  <HeroVisualization />
                </div>
              </div>

              {/* Principles strip */}
              <div class="mt-14 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--border-hairline)] sm:grid-cols-4">
                <For each={PRINCIPLES}>
                  {([title, desc]) => (
                    <div class="bg-[var(--bg-canvas)] p-4">
                      <div class="text-sm font-medium">{title}</div>
                      <p class="mt-1 text-xs leading-relaxed text-[var(--fg-muted)]">{desc}</p>
                    </div>
                  )}
                </For>
              </div>
            </section>

            {/* Core Apps */}
            <section id="apps" class="border-b border-[var(--border-hairline)] py-16 sm:py-20">
              <div class="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <div class="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                    Applications
                  </div>
                  <h2 class="mt-1 text-2xl font-semibold tracking-tight">
                    Apps
                  </h2>
                </div>
                <p class="text-xs text-[var(--fg-muted)]">
                  Explore each app, its supported platforms and the latest release.
                </p>
              </div>

              <div class="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
                <For each={WAVE_1_PRODUCTS}>
                  {(p) => (
                    <a
                      href={`/${p.slug}`}
                      onClick={goToPage(`/${p.slug}`)}
                      class="group flex flex-col justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-5 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface)]/50"
                    >
                      <div>
                        <div class="flex items-start justify-between gap-4">
                          <div class="flex items-center gap-3">
                            <LogoMark kind={p.slug} class="h-9 w-9 shrink-0" />
                            <div>
                              <div class="flex items-baseline gap-2">
                                <span class="text-base font-semibold tracking-tight">{p.name}</span>
                                <span class="font-mono text-xs text-[var(--fg-muted)]">
                                  ({p.meaning})
                                </span>
                              </div>
                              <div class="text-xs text-[var(--fg-muted)]">{p.category}</div>
                            </div>
                          </div>
                          <span class="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--fg-secondary)]">
                            {p.latestRelease ? p.latestRelease.version : p.status}
                          </span>
                        </div>

                        <p class="mt-4 text-sm leading-relaxed text-[var(--fg-secondary)]">
                          {p.tagline}
                        </p>
                      </div>

                      <div class="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3 font-mono text-[11px] text-[var(--fg-muted)]">
                        <span>{p.platforms.join(" · ")}</span>
                        <span class="text-[var(--fg-secondary)] group-hover:text-[var(--fg-primary)]">
                          {p.deviceShowcase || p.desktopShowcase
                            ? "Overview & screens →"
                            : "Overview →"}
                        </span>
                      </div>
                    </a>
                  )}
                </For>
              </div>
            </section>

            {/* Shared Platform */}
            <section id="platform" class="border-b border-[var(--border-hairline)] py-16 sm:py-20">
              <div class="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                Shared Platform · Apache-2.0
              </div>
              <h2 class="mt-1 text-2xl font-semibold tracking-tight">
                Shared tools for phones, desktops and home nodes.
              </h2>
              <p class="mt-2 max-w-2xl text-sm text-[var(--fg-secondary)]">
                Atlify apps share tools for pairing devices, syncing changes and building
                interfaces for different screens.
              </p>

              <div class="mt-8 divide-y divide-[var(--border-hairline)] rounded-lg border border-[var(--border-hairline)]">
                <For each={PLATFORM_REPOS}>
                  {(item) => (
                    <a
                      href={item.repo}
                      target="_blank"
                      rel="noreferrer"
                      class="group flex flex-col gap-2 p-4 transition-colors hover:bg-[var(--bg-surface)] sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                    >
                      <div class="min-w-44">
                        <div class="font-mono text-sm font-medium">atlifylabs/{item.name}</div>
                        <div class="text-xs text-[var(--fg-muted)]">{item.layer}</div>
                      </div>
                      <p class="flex-1 text-sm text-[var(--fg-secondary)]">{item.description}</p>
                      <span class="shrink-0 font-mono text-xs text-[var(--fg-muted)] group-hover:text-[var(--fg-primary)]">
                        {item.license} ↗
                      </span>
                    </a>
                  )}
                </For>
              </div>
            </section>

            {/* Roadmap */}
            <section id="roadmap" class="py-16 sm:py-20">
              <div class="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <div class="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                    Roadmap
                  </div>
                  <h2 class="mt-1 text-2xl font-semibold tracking-tight">What comes next</h2>
                </div>
                <a
                  href={`https://github.com/${GITHUB_ORG}/standards/blob/main/ROADMAP.md`}
                  target="_blank"
                  rel="noreferrer"
                  class="font-mono text-xs text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]"
                >
                  Read full ROADMAP.md ↗
                </a>
              </div>

              <div class="mt-8 rounded-lg border border-[var(--border-hairline)]">
                <table class="roadmap w-full border-collapse text-left text-sm">
                  <thead>
                    <tr class="border-b border-[var(--border-hairline)] bg-[var(--bg-sidebar)] font-mono text-xs text-[var(--fg-muted)]">
                      <th class="px-4 py-2.5 font-medium">Name</th>
                      <th class="px-4 py-2.5 font-medium">Replaces</th>
                      <th class="px-4 py-2.5 font-medium">Scope</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-[var(--border-hairline)]">
                    <For each={FUTURE_PRODUCTS}>
                      {(row) => (
                        <tr
                          onClick={goToPage(`/${row.slug}`)}
                          class="cursor-pointer hover:bg-[var(--bg-surface)]/60"
                        >
                          <td class="whitespace-nowrap px-4 py-3 font-mono text-sm font-medium">
                            <a
                              href={`/${row.slug}`}
                              onClick={goToPage(`/${row.slug}`)}
                              class="hover:underline"
                            >
                              {row.name}
                            </a>{" "}
                            <span class="text-xs font-normal text-[var(--fg-muted)]">
                              ({row.meaning})
                            </span>
                          </td>
                          <td class="whitespace-nowrap px-4 py-3 text-xs text-[var(--fg-secondary)]">
                            {row.replaces}
                          </td>
                          <td class="px-4 py-3 text-sm text-[var(--fg-secondary)]">
                            {row.tagline}
                          </td>
                        </tr>
                      )}
                    </For>
                  </tbody>
                </table>
              </div>
            </section>
          </main>
        }
      >
        <Match when={isStatusPage()}>
          <StatusPage />
        </Match>
        <Match when={activeProduct()}>
          {(product) => <AppPage product={product()} onBack={goHomeSection("#apps")} />}
        </Match>
      </Switch>
      </div>

      {/* Footer */}
      <footer class="mt-auto border-t border-[var(--border-hairline)] bg-[var(--bg-sidebar)]">
        <div class="mx-auto flex max-w-5xl flex-col items-start justify-between gap-4 px-6 py-8 text-xs text-[var(--fg-muted)] lg:flex-row lg:items-center">
          <div class="flex items-center gap-2">
            <LogoMark kind="atlify" class="h-4 w-4 text-[var(--fg-primary)]" />
            <span>Atlify · Open source · Apache-2.0 and GPL-3.0</span>
          </div>
          <div class="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-3 font-mono">
            <a
              href="/status"
              onClick={goToPage("/status")}
              class="hover:text-[var(--fg-primary)]"
            >
              atlify.com/status
            </a>
            <a
              href="https://x.com/atlify"
              target="_blank"
              rel="noreferrer"
              class="inline-flex items-center gap-1.5 hover:text-[var(--fg-primary)]"
            >
              <AtSign class="h-3 w-3" aria-hidden="true" />
              <span>@atlify</span>
            </a>
            <a
              href={`https://github.com/${GITHUB_ORG}`}
              target="_blank"
              rel="noreferrer"
              class="inline-flex items-center gap-1.5 hover:text-[var(--fg-primary)]"
            >
              <CodeXml class="h-3.5 w-3.5" aria-hidden="true" />
              <span>atlifylabs</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
