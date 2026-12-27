"use client";

import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type WithClassName<T> = Omit<T, "className"> & { className?: string };

export const Tabs = BaseTabs.Root;

/** Pass aria-label to name the group. Scrolls sideways when labels are long. */
export function TabsList({ className, children, ...props }: WithClassName<ComponentProps<typeof BaseTabs.List>>) {
  return (
    <BaseTabs.List className={cn("relative flex gap-1 overflow-x-auto border-b", className)} {...props}>
      {children}
      <BaseTabs.Indicator className="absolute bottom-0 left-(--active-tab-left) h-0.5 w-(--active-tab-width) bg-primary transition-all duration-200" />
    </BaseTabs.List>
  );
}

export function TabsTrigger({ className, ...props }: WithClassName<ComponentProps<typeof BaseTabs.Tab>>) {
  return (
    <BaseTabs.Tab
      className={cn(
        "min-h-11 cursor-pointer px-3.5 text-body-sm font-medium whitespace-nowrap text-ink-muted transition-colors hover:text-ink focus-visible:-outline-offset-2 data-active:text-primary data-disabled:cursor-not-allowed data-disabled:opacity-55",
        className,
      )}
      {...props}
    />
  );
}

export function TabsContent({ className, ...props }: WithClassName<ComponentProps<typeof BaseTabs.Panel>>) {
  return <BaseTabs.Panel className={cn("pt-5", className)} {...props} />;
}
