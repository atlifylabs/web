import { createSignal, onCleanup, onMount } from "solid-js";

export type ThemeMode = "system" | "light" | "dark";

function applyTheme(mode: ThemeMode) {
  const dark =
    mode === "dark" ||
    (mode === "system" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

/** Reactive boolean tracking whether the document is currently in dark mode. */
export function useIsDark() {
  const read = () =>
    typeof document !== "undefined" &&
    document.documentElement.classList.contains("dark");
  const [isDark, setIsDark] = createSignal(read());

  onMount(() => {
    setIsDark(read());
    const observer = new MutationObserver(() => setIsDark(read()));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    onCleanup(() => observer.disconnect());
  });

  return isDark;
}

export function ThemeToggle() {
  const [mode, setMode] = createSignal<ThemeMode>("system");

  onMount(() => {
    let saved: ThemeMode = "system";
    try {
      const preference = localStorage.getItem("atlify-theme");
      if (preference === "light" || preference === "dark") saved = preference;
    } catch {
      // Storage may be disabled. System settings still work.
    }
    setMode(saved);
    applyTheme(saved);

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (mode() === "system") applyTheme("system");
    };
    mq.addEventListener("change", onChange);
    onCleanup(() => mq.removeEventListener("change", onChange));
  });

  const cycle = () => {
    const order: ThemeMode[] = ["system", "light", "dark"];
    const next = order[(order.indexOf(mode()) + 1) % order.length];
    setMode(next);
    try {
      localStorage.setItem("atlify-theme", next);
    } catch {
      // Keep the current session responsive when storage is unavailable.
    }
    applyTheme(next);
  };

  const label = () =>
    mode() === "system" ? "System" : mode() === "light" ? "Light" : "Dark";

  return (
    <button
      type="button"
      onClick={cycle}
      aria-label={`Color theme: ${label()}`}
      title={`Theme: ${label()} (click to switch)`}
      class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 font-mono text-xs text-[var(--fg-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg-primary)]"
    >
      <span class="inline-block h-2 w-2 rounded-full bg-[var(--fg-primary)]" />
      <span>{label()}</span>
    </button>
  );
}
