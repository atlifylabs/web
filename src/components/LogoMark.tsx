import { Switch, Match } from "solid-js";
import type { MarkKind } from "../lib/catalog";

export function LogoMark(props: { kind: MarkKind; class?: string }) {
  const cls = () => props.class ?? "h-7 w-7";

  return (
    <Switch>
      <Match when={props.kind === "atlify"}>
        <svg viewBox="0 0 64 64" fill="none" class={cls()} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" stroke="currentColor" stroke-width="3.5" />
          <path d="M18 47L32 16L46 47" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M23.5 36.5H40.5" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" />
          <circle cx="32" cy="16" r="3" fill="currentColor" />
          <circle cx="18" cy="47" r="3" fill="currentColor" />
          <circle cx="46" cy="47" r="3" fill="currentColor" />
        </svg>
      </Match>
      <Match when={props.kind === "skriv"}>
        <svg viewBox="0 0 64 64" fill="none" class={cls()} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" stroke="currentColor" stroke-width="3.5" />
          <path d="M16 20H48V40H27L16 48V20Z" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M24 28H40M24 34H34" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" />
        </svg>
      </Match>
      <Match when={props.kind === "tavle"}>
        <svg viewBox="0 0 64 64" fill="none" class={cls()} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" stroke="currentColor" stroke-width="3.5" />
          <rect x="15" y="17" width="34" height="30" rx="4" stroke="currentColor" stroke-width="3.2" />
          <path d="M26 17V47M38 17V47M26 29H49" stroke="currentColor" stroke-width="3" />
        </svg>
      </Match>
      <Match when={props.kind === "lytt"}>
        <svg viewBox="0 0 64 64" fill="none" class={cls()} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" stroke="currentColor" stroke-width="3.5" />
          <circle cx="32" cy="32" r="15" stroke="currentColor" stroke-width="3.2" />
          <circle cx="32" cy="32" r="6" stroke="currentColor" stroke-width="3.2" />
          <circle cx="32" cy="32" r="2" fill="currentColor" />
        </svg>
      </Match>
      <Match when={props.kind === "heim"}>
        <svg viewBox="0 0 64 64" fill="none" class={cls()} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" stroke="currentColor" stroke-width="3.5" />
          <path d="M16 30L32 16L48 30" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M21 26V47H43V26" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
          <circle cx="32" cy="36" r="3.5" fill="currentColor" />
        </svg>
      </Match>
      <Match when={props.kind === "gnist"}>
        <svg viewBox="0 0 64 64" fill="none" class={cls()} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" stroke="currentColor" stroke-width="3.5" />
          <path d="M35 14L20 35H32L29 50L44 29H32L35 14Z" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </Match>
      <Match when={props.kind === "hvisk"}>
        <svg viewBox="0 0 64 64" fill="none" class={cls()} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" stroke="currentColor" stroke-width="3.5" />
          <circle cx="32" cy="31" r="14" stroke="currentColor" stroke-width="3.2" stroke-dasharray="6 4" />
          <path d="M26 31C28 28 30 34 32 31C34 28 36 34 38 31" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </Match>
    </Switch>
  );
}
