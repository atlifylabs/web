import { type ComponentProps, splitProps } from "solid-js";
import { cn } from "./utils";

export const Card = (props: ComponentProps<"div">) => {
  const [local, others] = splitProps(props, ["class"]);
  return (
    <div
      data-slot="card"
      class={cn(
        "flex flex-col rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--fg-primary)]",
        local.class,
      )}
      {...others}
    />
  );
};

export const CardHeader = (props: ComponentProps<"div">) => {
  const [local, others] = splitProps(props, ["class"]);
  return (
    <div
      data-slot="card-header"
      class={cn("flex flex-col gap-1 p-5", local.class)}
      {...others}
    />
  );
};

export const CardTitle = (props: ComponentProps<"div">) => {
  const [local, others] = splitProps(props, ["class"]);
  return (
    <div
      data-slot="card-title"
      class={cn("font-semibold tracking-tight", local.class)}
      {...others}
    />
  );
};

export const CardDescription = (props: ComponentProps<"div">) => {
  const [local, others] = splitProps(props, ["class"]);
  return (
    <div
      data-slot="card-description"
      class={cn("text-xs text-[var(--fg-muted)]", local.class)}
      {...others}
    />
  );
};

export const CardContent = (props: ComponentProps<"div">) => {
  const [local, others] = splitProps(props, ["class"]);
  return (
    <div data-slot="card-content" class={cn("px-5 pb-5", local.class)} {...others} />
  );
};
