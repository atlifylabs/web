# Atlify Web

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
