import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import {
  Content,
  List,
  Root,
  Trigger,
  type TabsContentProps,
  type TabsListProps,
  type TabsRootProps,
  type TabsTriggerProps,
} from "@kobalte/core/tabs";
import { type ComponentProps, splitProps, type ValidComponent } from "solid-js";
import { cn } from "./utils";

export const Tabs = <T extends ValidComponent = "div">(
  props: PolymorphicProps<T, TabsRootProps<T>> &
    Pick<ComponentProps<T>, "class" | "children">,
) => {
  const [local, others] = splitProps(props as TabsRootProps & { class?: string }, [
    "class",
  ]);
  return (
    <Root
      data-slot="tabs"
      class={cn("flex flex-col", local.class)}
      {...others}
    />
  );
};

export const TabsList = <T extends ValidComponent = "div">(
  props: PolymorphicProps<T, TabsListProps<T>> &
    Pick<ComponentProps<T>, "class" | "children">,
) => {
  const [local, others] = splitProps(props as TabsListProps & { class?: string }, [
    "class",
  ]);
  return (
    <List
      data-slot="tabs-list"
      class={cn(
        "inline-flex h-8 w-fit items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5 text-[var(--fg-muted)]",
        local.class,
      )}
      {...others}
    />
  );
};

export const TabsTrigger = <T extends ValidComponent = "button">(
  props: PolymorphicProps<T, TabsTriggerProps<T>> &
    Pick<ComponentProps<T>, "class" | "children">,
) => {
  const [local, others] = splitProps(
    props as TabsTriggerProps & { class?: string },
    ["class"],
  );
  return (
    <Trigger
      data-slot="tabs-trigger"
      class={cn(
        "inline-flex h-full items-center justify-center whitespace-nowrap rounded px-2.5 font-mono text-xs font-medium transition-colors outline-none hover:text-[var(--fg-primary)] data-[selected]:bg-[var(--bg-canvas)] data-[selected]:text-[var(--fg-primary)] data-[selected]:shadow-xs",
        local.class,
      )}
      {...others}
    />
  );
};

export const TabsContent = <T extends ValidComponent = "div">(
  props: PolymorphicProps<T, TabsContentProps<T>> &
    Pick<ComponentProps<T>, "class" | "children">,
) => {
  const [local, others] = splitProps(
    props as TabsContentProps & { class?: string },
    ["class"],
  );
  return (
    <Content data-slot="tabs-content" class={cn("outline-none", local.class)} {...others} />
  );
};
