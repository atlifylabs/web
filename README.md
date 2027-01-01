# <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/atlifylabs/standards/main/assets/logos/atlify-dark.svg"><img src="https://raw.githubusercontent.com/atlifylabs/standards/main/assets/logos/atlify-light.svg" width="40" height="40" align="center" alt=""></picture> Atlify Web

> Shared SolidJS component library (`@atlify/ui`), official website, live relay status page, and RFC-0003 release manifest router for Atlify.

[atlify.com](https://atlify.com) · [Relay Status](https://atlify.com/status) · [Web Standard](https://github.com/atlifylabs/standards/blob/main/design/WEB.md) · `Apache-2.0`

---

## Architecture

| Path | Stack | Responsibility |
|---|---|---|
| `packages/ui` | SolidJS + Tailwind CSS v4 | Shared `@atlify/ui` design system (`tokens.css`, `LogoMark`, `ThemeToggle`, `Badge`, `StatusPill`, `SectionHeader`, `SegmentedControl`, `CodeBlock`, `DeviceFrame`) |
| `src/` | SolidJS + Vite | Single-page site for [atlify.com](https://atlify.com), dedicated app showcase pages (`/<slug>`), and `/status` |
| `api/releases/` | Vercel Web Functions | Domain-anchored RFC-0003 redirect router (`releases.atlify.com/<app>/latest.json`) |
| `api/` | Vercel Web Functions + DynamoDB | Live relay telemetry endpoints (`/api/metrics`, `/api/ingest`, `/api/badge.svg`, `/api/alerts/check`) |

## Quickstart

Use Node 24 and the committed lockfile.

```bash
npm ci
npm run dev
```

Typecheck and build production assets:

```bash
npm run typecheck
npm test
npm run build
```

After a stable GitHub release, run `npm run releases:sync` and commit `shared/releases.json`. The app badges and both release redirect handlers share this list. `npm run releases:check` compares all versions with GitHub without changing files. Normal builds and tests work offline after dependency installation.

Deploy production updates to [atlify.com](https://atlify.com):

```bash
vercel deploy --prod
```

## Product screenshots and demos

Capture the same screen with the app set to Light and Dark. Use sample data, hide system bars and notifications, and check that text, controls and QR codes are readable. Store each pair in `public/media/<app>/` as `<screen>-light.png` and `<screen>-dark.png`. Reference it with `mediaPair("app", "screen")` in `src/lib/catalog.ts`. The catalog also specifies the phone and desktop capture sizes.

A demo uses the same pairs for each frame. Put a representative still first for reduced motion. Set each frame's duration in milliseconds. Use `desktop` or `phone` for a single surface. For `sync`, provide both captures of the same step. Previous and next pause playback and let visitors inspect the sequence at their own pace. Run `npm test` to check the PNGs, then switch themes during playback and while a preview is enlarged. Check both mobile and desktop widths.

The native apps use synthetic data for these captures. [Heim](https://github.com/atlifylabs/heim/tree/1a223f30f9617c14edf96d2d45280944f5abc6ca) uses the offline dashboard and 400 × 300 panel renderer with example totals. Both views use the same input with and without `--hide-counts`. Mark E-Ink display captures with `surface: "panel"` on the screenshot item. [Lytt](https://github.com/atlifylabs/lytt/tree/9dda22d28d1f8985dcbc0f7f806d3c361725732e) uses a sample podcast library and [Tavle](https://github.com/atlifylabs/tavle/tree/10ff124b378cca26f2c69bcad49536b66c66b16a) uses a sample field guide project. Both apps use Apache-2.0. Other captures come from [Skriv](https://github.com/atlifylabs/skriv/tree/cafb6b886ea3261f9b8fc2e6c11fc296af5fe827) and [Gnist](https://github.com/atlifylabs/gnist/tree/d7eba5aad9c1da0cd71c75ddc28162b8214f1298) (Apache-2.0) and [Hvisk](https://github.com/atlifylabs/hvisk/tree/d4f1cb6f5e23aef55cab648c19588d313adc5274) (GPL-3.0). The phone captures came from a Mudita Kompakt. The desktop apps ran in isolated Linux sessions. Animated sequences illustrate sample workflows with no live account or device connection.

## Using `@atlify/ui`

`packages/ui` mirrors `atlify-gpui` (desktop), `com.atlify:ui` (Android), and `AtlifyKit` (Apple) for the web platform. Import design tokens and primitives directly:

```tsx
import { LogoMark, ThemeToggle, CodeBlock, SegmentedControl } from "@atlify/ui";
```

## Relay observations

The dashboard reports received samples. A gap in the readings is unknown. A failed storage read or empty table returns HTTP 503, and the UI marks any retained readings as stale. The authenticated monitor groups incidents by region and condition. Changing counters alone do not trigger another notification before the six-hour reminder. A failed recovery delivery stays pending for the next check.

## Technical Notes

- **Zero Next.js, zero React, zero trackers:** Static SolidJS output with lightweight Vercel Web Functions only for release redirects and relay telemetry.
- **Required production env vars for `/status`:** `METRICS_AWS_REGION`, `METRICS_AWS_ACCESS_KEY_ID`, `METRICS_AWS_SECRET_ACCESS_KEY`, `METRICS_DYNAMODB_TABLE`, `ATLIFY_METRICS_TOKEN`.

## License

Apache-2.0. See [LICENSE](./LICENSE).

## One-line installers

The Vite plugin serves `/<app>.sh` in development and emits the same static scripts in production for Tavle, Skriv, Lytt and Heim. `npm run releases:sync` refreshes both the version catalog and the platform SHA-256 pins. Review both diffs together. Changes to a previously pinned digest stop synchronization. Installs use per-user paths, refuse existing commands and leave device access and service startup to the user.
