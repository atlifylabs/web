import { createSignal, onCleanup, onMount } from "solid-js";

type Mode = "system" | "light" | "dark";

function applyTheme(mode: Mode) {
  const dark =
    mode === "dark" ||
    (mode === "system" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

export function ThemeToggle() {
  const [mode, setMode] = createSignal<Mode>("system");

  onMount(() => {
    const saved = (localStorage.getItem("atlify-theme") as Mode | null) ?? "system";
    setMode(saved);
    applyTheme(saved);

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      const cur = (localStorage.getItem("atlify-theme") as Mode | null) ?? "system";
      if (cur === "system") applyTheme("system");
    };
    mq.addEventListener("change", onChange);
    onCleanup(() => mq.removeEventListener("change", onChange));
  });

  const cycle = () => {
    const cur = mode();
    const next: Mode = cur === "system" ? "light" : cur === "light" ? "dark" : "system";
    setMode(next);
    localStorage.setItem("atlify-theme", next);
    applyTheme(next);
  };

  return (
    <button
      type="button"
      onClick={cycle}
      class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 font-mono text-xs text-[var(--fg-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg-primary)]"
      aria-label="Cycle theme mode"
      title="Theme: System / Light / Dark"
    >
      <span class="h-1.5 w-1.5 rounded-full bg-[var(--fg-primary)]" />
      <span>{mode()}</span>
    </button>
  );
}
