import { For, Show, createSignal, type JSX } from "solid-js";

export function Badge(props: { children: JSX.Element; class?: string }) {
  return (
    <span
      class={`inline-flex items-center rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--fg-secondary)] ${
        props.class ?? ""
      }`}
    >
      {props.children}
    </span>
  );
}

export function StatusPill(props: {
  label: string;
  tone?: "ok" | "warn" | "error";
}) {
  const dotColor = () =>
    props.tone === "error"
      ? "bg-[var(--accent-red)]"
      : props.tone === "warn"
        ? "bg-[var(--accent-amber)]"
        : "bg-[var(--accent-green)]";

  return (
    <span class="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 font-mono text-xs text-[var(--fg-secondary)]">
      <span class={`h-2 w-2 rounded-full ${dotColor()}`} />
      <span>{props.label}</span>
    </span>
  );
}

export function SectionHeader(props: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  right?: JSX.Element;
}) {
  return (
    <div class="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
      <div>
        <Show when={props.eyebrow}>
          {(e) => (
            <div class="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
              {e()}
            </div>
          )}
        </Show>
        <h2 class="mt-1 text-2xl font-semibold tracking-tight">{props.title}</h2>
        <Show when={props.subtitle}>
          {(s) => <p class="mt-1.5 max-w-2xl text-sm text-[var(--fg-secondary)]">{s()}</p>}
        </Show>
      </div>
      <Show when={props.right}>{props.right}</Show>
    </div>
  );
}

export function SegmentedControl<T extends string>(props: {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
}) {
  return (
    <div
      role="group"
      aria-label={props.ariaLabel}
      class="inline-flex items-center self-start rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5 font-mono text-xs"
    >
      <For each={props.options}>
        {(opt) => (
          <button
            type="button"
            onClick={() => props.onChange(opt.value)}
            class={`rounded px-2.5 py-1 transition-colors ${
              props.value === opt.value
                ? "bg-[var(--bg-canvas)] font-medium text-[var(--fg-primary)] shadow-xs"
                : "text-[var(--fg-muted)] hover:text-[var(--fg-primary)]"
            }`}
          >
            {opt.label}
          </button>
        )}
      </For>
    </div>
  );
}

export function CodeBlock(props: { code: string; label?: string }) {
  const [copied, setCopied] = createSignal(false);

  const copy = () => {
    navigator.clipboard?.writeText(props.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div class="overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
      <div class="flex items-center justify-between border-b border-[var(--border-hairline)] px-3.5 py-2 font-mono text-[11px] text-[var(--fg-muted)]">
        <span>{props.label ?? "shell"}</span>
        <button
          type="button"
          onClick={copy}
          class="text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]"
        >
          {copied() ? "Copied" : "Copy"}
        </button>
      </div>
      <pre class="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[var(--fg-primary)]">
        <code>{props.code}</code>
      </pre>
    </div>
  );
}

export function DeviceFrame(props: {
  src: string;
  alt: string;
  onClick?: () => void;
  eager?: boolean;
  class?: string;
}) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      class={`group block overflow-hidden rounded-[22px] border border-zinc-800/80 bg-zinc-900 p-2.5 shadow-sm transition-transform duration-150 hover:-translate-y-0.5 dark:border-zinc-700/80 dark:bg-zinc-900 ${
        props.class ?? ""
      }`}
    >
      <div class="overflow-hidden rounded-[13px] border border-black/15 bg-white">
        <img
          src={props.src}
          alt={props.alt}
          loading={props.eager ? "eager" : "lazy"}
          class="block h-auto w-full object-contain"
        />
      </div>
    </button>
  );
}
