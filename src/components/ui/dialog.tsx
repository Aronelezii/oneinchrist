"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { IconButton } from "./icon-button";

export const Dialog = BaseDialog.Root;
/** Pass a Button through `render` to style the trigger or close control. */
export const DialogTrigger = BaseDialog.Trigger;
export const DialogClose = BaseDialog.Close;

const popupVariants = cva(
  "fixed z-50 flex flex-col overflow-y-auto overscroll-contain bg-surface shadow-overlay outline-none transition duration-200",
  {
    variants: {
      placement: {
        center:
          "top-1/2 left-1/2 max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-xl p-6 data-ending-style:opacity-0 data-starting-style:scale-98 data-starting-style:opacity-0 sm:p-7",
        /** A panel along the start edge, used for navigation on small screens. */
        side: "inset-y-0 start-0 w-[min(20rem,calc(100vw-3rem))] data-ending-style:-translate-x-full data-starting-style:-translate-x-full rtl:data-ending-style:translate-x-full rtl:data-starting-style:translate-x-full",
        /** A panel along the end edge, for details beside the page. */
        end: "inset-y-0 end-0 w-[min(22rem,calc(100vw-2rem))] data-ending-style:translate-x-full data-starting-style:translate-x-full rtl:data-ending-style:-translate-x-full rtl:data-starting-style:-translate-x-full",
      },
    },
    defaultVariants: { placement: "center" },
  },
);

export type DialogContentProps = VariantProps<typeof popupVariants> & {
  /** Translated name of the close button. */
  closeLabel: string;
  /** Where focus goes on closing, for dialogs opened without a DialogTrigger. */
  finalFocus?: ComponentProps<typeof BaseDialog.Popup>["finalFocus"];
  className?: string;
  children: ReactNode;
};

export function DialogContent({ placement, closeLabel, finalFocus, className, children }: DialogContentProps) {
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop className="fixed inset-0 z-50 bg-forest/50 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
      <BaseDialog.Popup finalFocus={finalFocus} className={cn(popupVariants({ placement }), className)}>
        {children}
        <BaseDialog.Close render={<IconButton label={closeLabel} className="absolute end-3 top-3" />}>
          <X aria-hidden="true" />
        </BaseDialog.Close>
      </BaseDialog.Popup>
    </BaseDialog.Portal>
  );
}

/** Every dialog needs a title; it is what screen readers announce. */
export function DialogTitle({ className, children }: { className?: string; children: ReactNode }) {
  return <BaseDialog.Title className={cn("pe-10 text-heading-3", className)}>{children}</BaseDialog.Title>;
}

export function DialogDescription({ className, children }: { className?: string; children: ReactNode }) {
  return <BaseDialog.Description className={cn("mt-2 text-ink-muted", className)}>{children}</BaseDialog.Description>;
}

export function DialogFooter({ children }: { children: ReactNode }) {
  return <div className="mt-6 flex flex-wrap justify-end gap-3">{children}</div>;
}
