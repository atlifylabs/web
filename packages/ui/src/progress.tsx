import { Fill, Root, Track, type ProgressRootProps } from "@kobalte/core/progress";
import { splitProps } from "solid-js";
import { cn } from "./utils";

type ProgressProps = ProgressRootProps & { class?: string };

export const Progress = (props: ProgressProps) => {
  const [local, others] = splitProps(props, ["class"]);
  return (
    <Root
      data-slot="progress"
      class={cn("relative h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface)]", local.class)}
      {...others}
    >
      <Track class="h-full w-full">
        <Fill class="h-full w-[var(--kb-progress-fill-width)] rounded-full bg-[var(--fg-primary)] transition-[width] duration-300" />
      </Track>
    </Root>
  );
};
