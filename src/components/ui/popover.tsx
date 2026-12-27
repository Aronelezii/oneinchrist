"use client";

import { Popover as BasePopover } from "@base-ui/react/popover";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export const Popover = BasePopover.Root;
/** Pass a Button through `render` to style the trigger. */
export const PopoverTrigger = BasePopover.Trigger;
/** Every popover needs a title; it is what screen readers announce. */
export const PopoverTitle = BasePopover.Title;

/** A small panel beside its button. Use a Dialog for anything that needs full attention. */
export function PopoverContent({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner align="end" sideOffset={8} collisionPadding={12} className="z-50">
        <BasePopover.Popup
          className={cn(
            "max-h-(--available-height) w-96 max-w-(--available-width) origin-(--transform-origin) overflow-y-auto rounded-lg border bg-surface shadow-overlay outline-none transition duration-150 data-ending-style:opacity-0 data-starting-style:scale-98 data-starting-style:opacity-0",
            className,
          )}
        >
          {children}
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}
