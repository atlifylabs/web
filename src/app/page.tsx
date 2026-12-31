import { LogoMark } from "@/components/LogoMark";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  GITHUB_ORG,
  PLATFORM_REPOS,
  ROADMAP_FUTURE,
  WAVE_1_PRODUCTS,
} from "@/lib/catalog";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--fg-primary)]">
      {/* Top Navigation */}
      <header className="sticky top-0 z-20 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/90 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
          <a href="#" className="flex items-center gap-2.5">
            <LogoMark kind="atlify" className="h-6 w-6" />
            <span className="text-sm font-semibold tracking-tight">Atlify Labs</span>
          </a>

          <nav className="hidden items-center gap-6 text-sm text-[var(--fg-secondary)] sm:flex">
            <a href="#products" className="hover:text-[var(--fg-primary)]">
              Products
            </a>
            <a href="#platform" className="hover:text-[var(--fg-primary)]">
              Platform
            </a>
            <a href="#roadmap" className="hover:text-[var(--fg-primary)]">
              Roadmap
            </a>
            <a
              href="https://status.atlify.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[var(--fg-primary)]"
            >
              <span className="h-2 w-2 rounded-full bg-[var(--accent-green)]" />
              <span>Relays</span>
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <a
              href={`https://github.com/${GITHUB_ORG}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-8 items-center rounded-md border border-[var(--border-hairline)] bg-[var(--fg-primary)] px-3 text-xs font-medium text-[var(--bg-canvas)] transition-opacity hover:opacity-85"
            >
              GitHub
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6">
        {/* Hero */}
        <section className="border-b border-[var(--border-hairline)] py-20 sm:py-28">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 font-mono text-xs text-[var(--fg-secondary)]">
            <span className="h-2 w-2 rounded-full bg-[var(--accent-green)]" />
            <span>iroh 1.7 p2p · pure rust · zero accounts · zero telemetry</span>
          </div>

          <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
            Rewriting SaaS for humans.
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--fg-secondary)] sm:text-lg">
            Calm, transparent, offline-first software built in Rust for distraction-free E-Ink
            phones, 120&nbsp;fps native desktops, and modern mobile devices — synced directly
            peer-to-peer over encrypted QUIC instead of centralized cloud databases.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#products"
              className="inline-flex h-10 items-center rounded-md bg-[var(--fg-primary)] px-4 text-sm font-medium text-[var(--bg-canvas)] transition-opacity hover:opacity-85"
            >
              Explore the Suite
            </a>
            <a
              href={`https://github.com/${GITHUB_ORG}/standards`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--fg-primary)] hover:border-[var(--border-strong)]"
            >
              Design Standards &amp; RFCs
            </a>
            <a
              href="https://status.atlify.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-[var(--border-hairline)] px-4 font-mono text-xs text-[var(--fg-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--fg-primary)]"
            >
              <span>status.atlify.com</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>

          {/* Principles strip */}
          <div className="mt-14 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--border-hairline)] sm:grid-cols-4">
            {[
              ["Offline-first", "Local SQLite, Loro CRDTs, and causal DAGs own your state."],
              ["Iroh as our cloud", "Encrypted QUIC hole-punching with optional Local-only mode."],
              ["E-Ink & GPUI native", "Zero animations on E-Ink; GPU-accelerated Rust on desktop."],
              ["Open & verifiable", "Apache-2.0 libraries, minisign releases, zero tracking."],
            ].map(([title, desc]) => (
              <div key={title} className="bg-[var(--bg-canvas)] p-4">
                <div className="text-sm font-medium">{title}</div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--fg-muted)]">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Wave 1 Products */}
        <section id="products" className="border-b border-[var(--border-hairline)] py-16 sm:py-20">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <div className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                Wave 1 · Core Suite
              </div>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight">
                Short Norwegian names. Quiet human tools.
              </h2>
            </div>
            <p className="text-xs text-[var(--fg-muted)]">
              One repository per product — protocol, desktop, and mobile shipped in lockstep.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
            {WAVE_1_PRODUCTS.map((p) => (
              <a
                key={p.slug}
                href={p.repo}
                target="_blank"
                rel="noreferrer"
                className="group flex flex-col justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-5 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface)]/50"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <LogoMark kind={p.slug} className="h-9 w-9 shrink-0" />
                      <div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-base font-semibold tracking-tight">{p.name}</span>
                          <span className="font-mono text-xs text-[var(--fg-muted)]">
                            /{p.meaning}/
                          </span>
                        </div>
                        <div className="text-xs text-[var(--fg-muted)]">{p.category}</div>
                      </div>
                    </div>
                    <span className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--fg-secondary)]">
                      {p.status}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[var(--fg-secondary)]">
                    {p.tagline}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3 font-mono text-[11px] text-[var(--fg-muted)]">
                  <span>{p.platforms.join(" · ")}</span>
                  <span className="text-[var(--fg-secondary)] group-hover:text-[var(--fg-primary)]">
                    {p.license} ↗
                  </span>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* Shared Platform */}
        <section id="platform" className="border-b border-[var(--border-hairline)] py-16 sm:py-20">
          <div className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
            Shared Platform · Apache-2.0
          </div>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">
            One foundation across desktop, E-Ink, Android, and iOS.
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[var(--fg-secondary)]">
            Every Atlify product builds on the same audited transport, identity, sync, and UI
            primitives — cached locally and in CI with{" "}
            <code className="rounded bg-[var(--bg-surface)] px-1.5 py-0.5 text-xs">
              mr-boxington
            </code>
            .
          </p>

          <div className="mt-8 divide-y divide-[var(--border-hairline)] rounded-lg border border-[var(--border-hairline)]">
            {PLATFORM_REPOS.map((item) => (
              <a
                key={item.name}
                href={item.repo}
                target="_blank"
                rel="noreferrer"
                className="group flex flex-col gap-2 p-4 transition-colors hover:bg-[var(--bg-surface)] sm:flex-row sm:items-center sm:justify-between sm:gap-6"
              >
                <div className="min-w-44">
                  <div className="font-mono text-sm font-medium">
                    atlifylabs/{item.name}
                  </div>
                  <div className="text-xs text-[var(--fg-muted)]">{item.layer}</div>
                </div>
                <p className="flex-1 text-sm text-[var(--fg-secondary)]">{item.description}</p>
                <span className="shrink-0 font-mono text-xs text-[var(--fg-muted)] group-hover:text-[var(--fg-primary)]">
                  {item.license} ↗
                </span>
              </a>
            ))}
          </div>
        </section>

        {/* Roadmap */}
        <section id="roadmap" className="py-16 sm:py-20">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <div className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                Waves 2–4 · Vision
              </div>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight">
                SaaS for Humans Roadmap
              </h2>
            </div>
            <a
              href={`https://github.com/${GITHUB_ORG}/standards/blob/main/ROADMAP.md`}
              target="_blank"
              rel="noreferrer"
              className="font-mono text-xs text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]"
            >
              Read full ROADMAP.md ↗
            </a>
          </div>

          <div className="mt-8 overflow-x-auto rounded-lg border border-[var(--border-hairline)]">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-sidebar)] font-mono text-xs text-[var(--fg-muted)]">
                  <th className="px-4 py-2.5 font-medium">Wave</th>
                  <th className="px-4 py-2.5 font-medium">Name</th>
                  <th className="px-4 py-2.5 font-medium">Replaces</th>
                  <th className="px-4 py-2.5 font-medium">Scope</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {ROADMAP_FUTURE.map((row) => (
                  <tr key={row.slug} className="hover:bg-[var(--bg-surface)]/60">
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-[var(--fg-muted)]">
                      {row.wave}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-sm font-medium">
                      {row.slug}{" "}
                      <span className="text-xs font-normal text-[var(--fg-muted)]">
                        /{row.meaning}/
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-[var(--fg-secondary)]">
                      {row.replaces}
                    </td>
                    <td className="px-4 py-3 text-sm text-[var(--fg-secondary)]">
                      {row.summary}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-sidebar)]">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-4 px-6 py-8 text-xs text-[var(--fg-muted)] sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <LogoMark kind="atlify" className="h-4 w-4 text-[var(--fg-primary)]" />
            <span>Atlify Labs · Open source under Apache-2.0 · Zero telemetry</span>
          </div>
          <div className="flex items-center gap-5 font-mono">
            <a
              href={`https://github.com/${GITHUB_ORG}`}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[var(--fg-primary)]"
            >
              github.com/atlifylabs
            </a>
            <a
              href="https://status.atlify.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[var(--fg-primary)]"
            >
              status.atlify.com
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
