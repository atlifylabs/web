# AGENTS.md — `atlifylabs/web`

Inherits global rules from [`../standards/AGENTS.md`](../standards/AGENTS.md) and visual tokens from [`../standards/DESIGN.md`](../standards/DESIGN.md).

## Stack & Commands
- SolidJS 1.9 + Vite 6 + Tailwind CSS v4 + `@atlify/ui` (`packages/ui/`, Zaidan / `@kobalte/core@^0.13.12`). Never add React or Next.js.
- Build: `npm run build` (must stay ~80 modules; always use direct icon paths `lucide-solid/icons/<name>`).
- Deploy: `vercel --prod` (project `atlify`, domain `https://atlify.com`).

## Repo Invariants
- Single-app architecture: `/status` and `/api/*` live here alongside all app pages (`/<slug>`).
- `CodeBlock` must wrap cleanly (`whitespace-pre-wrap break-words`, zero horizontal scrollbars) and use an icon-only Copy/Check button with `cursor-pointer`.
- Every app page hero displays its `latestRelease` badge and link up front.
- All diagrams (`RelayTopology.tsx`) and screenshots react to `useIsDark()`.
