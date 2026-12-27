"use client";

import { Menu } from "@base-ui/react/menu";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

export const Dropdown = Menu.Root;
/** Pass a Button through `render` to style the trigger. */
export const DropdownTrigger = Menu.Trigger;
export const DropdownGroup = Menu.Group;

export type DropdownContentProps = Pick<ComponentProps<typeof Menu.Positioner>, "align" | "side"> & {
  className?: string;
  children: ReactNode;
};

export function DropdownContent({ align = "start", side = "bottom", className, children }: DropdownContentProps) {
  return (
    <Menu.Portal>
      <Menu.Positioner align={align} side={side} sideOffset={6} collisionPadding={12} className="z-50 outline-none">
        <Menu.Popup
          className={cn(
            "max-h-(--available-height) max-w-(--available-width) min-w-48 origin-(--transform-origin) overflow-y-auto rounded-lg border bg-surface p-1.5 shadow-overlay outline-none transition duration-150 data-ending-style:opacity-0 data-starting-style:scale-97 data-starting-style:opacity-0",
            className,
          )}
        >
          {children}
        </Menu.Popup>
      </Menu.Positioner>
    </Menu.Portal>
  );
}

export type DropdownItemProps = Omit<ComponentProps<typeof Menu.Item>, "className"> & {
  tone?: "default" | "danger";
  className?: string;
};

export function DropdownItem({ tone = "default", className, ...props }: DropdownItemProps) {
  return (
    <Menu.Item
      className={cn(
        "flex min-h-11 cursor-pointer items-center gap-2.5 rounded-md px-3 py-2 text-body-sm outline-none select-none data-disabled:cursor-not-allowed data-disabled:opacity-55 data-highlighted:bg-surface-muted [&_svg]:size-4.5 [&_svg]:shrink-0",
        tone === "danger" && "text-danger data-highlighted:bg-danger-soft",
        className,
      )}
      {...props}
    />
  );
}

/** Must sit inside a DropdownGroup, which it names. */
export function DropdownLabel({ children }: { children: ReactNode }) {
  return <Menu.GroupLabel className="px-3 py-1.5 text-caption text-ink-muted">{children}</Menu.GroupLabel>;
}

export function DropdownSeparator() {
  return <Menu.Separator className="my-1.5 h-px bg-line" />;
}
