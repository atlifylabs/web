import { Switch, Match } from "solid-js";

export type AtlifyMarkKind =
  | "atlify"
  | "skriv"
  | "tavle"
  | "lytt"
  | "heim"
  | "gnist"
  | "hvisk"
  | "kilde"
  | "ark"
  | "hvelv"
  | "brev"
  | "tid"
  | "folk"
  | "glimt"
  | "bil";

export function LogoMark(props: { kind: AtlifyMarkKind; class?: string }) {
  const cls = () => props.class ?? "h-7 w-7";

  return (
    <Switch>
      <Match when={props.kind === "atlify"}>
        <svg viewBox="0 0 64 64" fill="none" class={cls()} aria-hidden="true">
          <circle cx="31" cy="32" r="9.5" stroke="currentColor" stroke-width="5" />
          <path
            d="M40.5 22.5V34.2C40.5 38.6 43.5 41.2 47.25 41.2C51.2 41.2 54 37.8 54 32C54 19.85 44.15 10 32 10C19.85 10 10 19.85 10 32C10 44.15 19.85 54 32 54C36.9 54 41.4 52.4 45 49.7"
            stroke="currentColor"
            stroke-width="5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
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
      <Match when={props.kind === "kilde"}>
        <svg viewBox="0 0 64 64" fill="none" class={cls()} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" stroke="currentColor" stroke-width="3.5" />
          <path d="M32 17V39M32 39L23 30M32 39L41 30" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M19 46H45" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" />
        </svg>
      </Match>
      <Match when={props.kind === "ark"}>
        <svg viewBox="0 0 64 64" fill="none" class={cls()} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" stroke="currentColor" stroke-width="3.5" />
          <path d="M20 16H38L44 22V48H20V16Z" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round" />
          <path d="M26 28H38M26 35H38M26 42H33" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
        </svg>
      </Match>
      <Match when={props.kind === "hvelv"}>
        <svg viewBox="0 0 64 64" fill="none" class={cls()} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" stroke="currentColor" stroke-width="3.5" />
          <rect x="17" y="20" width="30" height="24" rx="4" stroke="currentColor" stroke-width="3.2" />
          <circle cx="32" cy="32" r="5" stroke="currentColor" stroke-width="3.2" />
        </svg>
      </Match>
      <Match when={props.kind === "brev"}>
        <svg viewBox="0 0 64 64" fill="none" class={cls()} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" stroke="currentColor" stroke-width="3.5" />
          <rect x="15" y="20" width="34" height="24" rx="3" stroke="currentColor" stroke-width="3.2" />
          <path d="M16 22L32 34L48 22" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round" />
        </svg>
      </Match>
      <Match when={props.kind === "tid"}>
        <svg viewBox="0 0 64 64" fill="none" class={cls()} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" stroke="currentColor" stroke-width="3.5" />
          <circle cx="32" cy="32" r="15" stroke="currentColor" stroke-width="3.2" />
          <path d="M32 23V32L39 36" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </Match>
      <Match when={props.kind === "folk"}>
        <svg viewBox="0 0 64 64" fill="none" class={cls()} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" stroke="currentColor" stroke-width="3.5" />
          <circle cx="32" cy="25" r="7" stroke="currentColor" stroke-width="3.2" />
          <path d="M18 46C18 39 24 35 32 35C40 35 46 39 46 46" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" />
        </svg>
      </Match>
      <Match when={props.kind === "glimt"}>
        <svg viewBox="0 0 64 64" fill="none" class={cls()} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" stroke="currentColor" stroke-width="3.5" />
          <rect x="15" y="19" width="34" height="26" rx="3" stroke="currentColor" stroke-width="3.2" />
          <circle cx="25" cy="27" r="2.5" fill="currentColor" />
          <path d="M16 42L27 32L35 39L41 34L48 42" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </Match>
      <Match when={props.kind === "bil"}>
        <svg viewBox="0 0 64 64" fill="none" class={cls()} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" stroke="currentColor" stroke-width="3.5" />
          <path d="M16 37L20 24H44L48 37V44H16V37Z" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round" />
          <circle cx="23" cy="39" r="2.5" fill="currentColor" />
          <circle cx="41" cy="39" r="2.5" fill="currentColor" />
        </svg>
      </Match>
    </Switch>
  );
}
