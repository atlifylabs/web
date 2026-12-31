import { Badge, Button, Card, CardContent } from "@atlify/ui";
import RefreshCw from "lucide-solid/icons/refresh-cw";
import Wifi from "lucide-solid/icons/wifi";
import { For, Show, createEffect, createMemo, createSignal } from "solid-js";
import type { NodeSnapshot } from "../lib/status-types";

interface LatencyProbeProps {
  nodes: NodeSnapshot[];
  onMeasured?: (rtts: Record<string, number | null>) => void;
}

async function measureNodeRtt(url: string): Promise<number | null> {
  const endpoint = `${url.replace(/\/$/, "")}/ping`;
  try {
    await fetch(`${endpoint}?w=${Date.now()}`, {
      cache: "no-store",
      mode: "cors",
    });

    const samples: number[] = [];
    for (let i = 0; i < 2; i++) {
      const t0 = performance.now();
      const res = await fetch(`${endpoint}?t=${Date.now()}-${i}`, {
        cache: "no-store",
        mode: "cors",
      });
      if (res.ok) samples.push(Math.round(performance.now() - t0));
    }
    return samples.length > 0 ? Math.min(...samples) : null;
  } catch {
    return null;
  }
}

export function LatencyProbe(props: LatencyProbeProps) {
  const [rtts, setRtts] = createSignal<Record<string, number | null>>({});
  const [testing, setTesting] = createSignal(false);

  const nodeKey = createMemo(() =>
    props.nodes.map((n) => `${n.region}:${n.url}`).join(","),
  );

  const runProbe = async () => {
    const list = props.nodes;
    if (list.length === 0) return;
    setTesting(true);
    const entries = await Promise.all(
      list.map(async (n) => [n.region, await measureNodeRtt(n.url)] as const),
    );
    const next: Record<string, number | null> = {};
    for (const [region, ms] of entries) next[region] = ms;
    setRtts(next);
    props.onMeasured?.(next);
    setTesting(false);
  };

  createEffect(() => {
    void nodeKey();
    runProbe();
  });

  const sorted = createMemo(() => {
    const cur = rtts();
    return props.nodes
      .map((node) => ({ node, ms: cur[node.region] }))
      .filter(
        (x): x is { node: NodeSnapshot; ms: number } => typeof x.ms === "number",
      )
      .sort((a, b) => a.ms - b.ms);
  });

  const fastest = () => sorted()[0];
  const second = () => sorted()[1];
  const maxMs = () => Math.max(...sorted().map((x) => x.ms), 120);

  return (
    <Card>
      <CardContent class="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex items-center gap-2.5">
          <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--fg-muted)]">
            <Wifi class="h-4 w-4" />
          </div>
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-sm font-medium">Your Latency to Atlify Relays</span>
              <Show when={fastest()}>
                {(f) => (
                  <Badge class="border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    Closest: {f().node.label} ({f().ms} ms)
                    {second() ? ` · ${second()!.ms - f().ms} ms faster` : ""}
                  </Badge>
                )}
              </Show>
            </div>
            <p class="text-xs text-[var(--fg-muted)]">
              Measured directly from your browser via <code class="font-mono">/ping</code> · never
              logged
            </p>
          </div>
        </div>

        <div class="flex flex-1 flex-wrap items-center justify-end gap-4 sm:max-w-lg">
          <div class="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
            <For each={props.nodes}>
              {(node) => {
                const ms = () => rtts()[node.region];
                const isFastest = () => fastest()?.node.region === node.region;
                const pct = () => {
                  const v = ms();
                  return typeof v === "number"
                    ? Math.max(8, Math.min(100, (v / maxMs()) * 100))
                    : 0;
                };
                return (
                  <div class="space-y-1">
                    <div class="flex items-center justify-between text-xs">
                      <span class="font-medium">{node.label}</span>
                      <span
                        class={`font-mono tabular-nums ${
                          isFastest()
                            ? "font-semibold text-emerald-600 dark:text-emerald-400"
                            : "text-[var(--fg-muted)]"
                        }`}
                      >
                        {typeof ms() === "number"
                          ? `${ms()} ms`
                          : testing()
                            ? "..."
                            : "-"}
                      </span>
                    </div>
                    <div class="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface)]">
                      <div
                        class={`h-full rounded-full transition-all duration-300 ${
                          isFastest() ? "bg-emerald-500" : "bg-sky-500/70"
                        }`}
                        style={{ width: `${pct()}%` }}
                      />
                    </div>
                  </div>
                );
              }}
            </For>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={runProbe}
            disabled={testing()}
          >
            <RefreshCw class={`h-3 w-3 ${testing() ? "animate-spin" : ""}`} />
            Re-test
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
