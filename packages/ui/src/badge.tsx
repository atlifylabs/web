import { cva, type VariantProps } from "class-variance-authority";
import { type ComponentProps, splitProps } from "solid-js";
import { cn } from "./utils";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded border px-2 py-0.5 font-mono text-[11px] font-medium transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-[var(--fg-primary)] text-[var(--bg-canvas)]",
        secondary:
          "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--fg-secondary)]",
        outline:
          "border-[var(--border-hairline)] bg-transparent text-[var(--fg-secondary)]",
      },
    },
    defaultVariants: {
      variant: "secondary",
    },
  },
);

type BadgeProps = ComponentProps<"span"> & VariantProps<typeof badgeVariants>;

export const Badge = (props: BadgeProps) => {
  const [local, others] = splitProps(props, ["class", "variant"]);
  return (
    <span
      data-slot="badge"
      class={cn(badgeVariants({ variant: local.variant }), local.class)}
      {...others}
    />
  );
};

export { badgeVariants, type BadgeProps };
