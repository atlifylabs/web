import { For, Show, createSignal, onCleanup, type JSX } from "solid-js";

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
            class={`cursor-pointer rounded px-2.5 py-1 transition-colors ${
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

export function createClipboard() {
  const [copied, setCopied] = createSignal<string | null>(null);
  const [failed, setFailed] = createSignal(false);
  let timer: number | undefined;
  let attempt = 0;
  onCleanup(() => {
    attempt++;
    window.clearTimeout(timer);
  });

  const copy = async (value: string) => {
    const id = ++attempt;
    window.clearTimeout(timer);
    setCopied(null);
    setFailed(false);
    try {
      await navigator.clipboard.writeText(value);
      if (id !== attempt) return;
      setCopied(value);
      timer = window.setTimeout(() => setCopied(null), 1600);
    } catch {
      if (id === attempt) {
        setFailed(true);
        timer = window.setTimeout(() => setFailed(false), 6000);
      }
    }
  };
  return { copy, copied, failed };
}

export function CodeBlock(props: { code: string; label?: string }) {
  const { copy, copied, failed } = createClipboard();
  return (
    <div class="overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
      <div class="flex items-center justify-between border-b border-[var(--border-hairline)] px-3.5 py-2 font-mono text-[11px] text-[var(--fg-muted)]">
        <span>{props.label ?? "shell"}</span>
        <button
          type="button"
          onClick={() => copy(props.code)}
          aria-label={copied() ? "Copied to clipboard" : "Copy to clipboard"}
          title={copied() ? "Copied" : "Copy"}
          class="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded text-[var(--fg-muted)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--fg-primary)]"
        >
          <Show
            when={copied() === props.code}
            fallback={
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="h-3.5 w-3.5"
                aria-hidden="true"
              >
                <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
              </svg>
            }
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.2"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="h-3.5 w-3.5 text-[var(--accent-green)]"
              aria-hidden="true"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </Show>
        </button>
      </div>
      <Show when={failed()}>
        <p class="px-4 pt-3 text-xs" role="status">Clipboard unavailable. Select the code below to copy it.</p>
      </Show>
      <pre class="whitespace-pre-wrap break-words [overflow-wrap:anywhere] p-4 font-mono text-xs leading-relaxed text-[var(--fg-primary)]">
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
  width?: number;
  height?: number;
  class?: string;
}) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      class={`group block cursor-pointer overflow-hidden rounded-[22px] border border-zinc-200/90 bg-white p-2 shadow-[0_8px_28px_rgba(0,0,0,0.06)] transition-all duration-150 hover:-translate-y-0.5 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-[0_12px_32px_rgba(0,0,0,0.45)] dark:hover:border-zinc-700 ${
        props.class ?? ""
      }`}
    >
      <div class="overflow-hidden rounded-[14px] ring-1 ring-zinc-200/80 dark:ring-white/10">
        <Show when={props.src} keyed>
          {(src) => (
            <img
              src={src}
              alt={props.alt}
              width={props.width}
              height={props.height}
              loading={props.eager ? "eager" : "lazy"}
              class="block h-auto w-full object-contain"
            />
          )}
        </Show>
      </div>
    </button>
  );
}
