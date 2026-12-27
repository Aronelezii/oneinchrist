"use client";

import { Menu } from "lucide-react";
import { useState, type MouseEvent, type ReactNode } from "react";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";
import { cn } from "@/lib/cn";

export type MenuDrawerProps = {
  openLabel: string;
  closeLabel: string;
  title: string;
  /** Dark panels match the administration sidebar. */
  tone?: "light" | "dark";
  className?: string;
  /** Rendered on the server and passed in, so the menu itself adds little JavaScript. */
  children: ReactNode;
};

/** Navigation for screens too narrow for the header links or sidebar. */
export function MenuDrawer({ openLabel, closeLabel, title, tone = "light", className, children }: MenuDrawerProps) {
  const [open, setOpen] = useState(false);

  function closeOnNavigate(event: MouseEvent) {
    if ((event.target as Element).closest("a")) setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<IconButton label={openLabel} className={className} />}>
        <Menu aria-hidden="true" />
      </DialogTrigger>
      <DialogContent
        placement="side"
        closeLabel={closeLabel}
        className={cn(tone === "dark" && "on-dark bg-forest text-on-dark [&>button]:text-on-dark [&>button]:enabled:hover:bg-green")}
      >
        <DialogTitle className="flex min-h-header items-center px-6">{title}</DialogTitle>
        <div onClick={closeOnNavigate} className="flex flex-1 flex-col gap-6 px-3 pb-6">
          {children}
        </div>
      </DialogContent>
    </Dialog>
  );
}
