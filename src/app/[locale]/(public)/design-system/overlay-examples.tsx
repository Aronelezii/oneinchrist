"use client";

import { Heart, Link2, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  Dropdown,
  DropdownContent,
  DropdownGroup,
  DropdownItem,
  DropdownLabel,
  DropdownSeparator,
  DropdownTrigger,
} from "@/components/ui/dropdown";
import { IconButton } from "@/components/ui/icon-button";
import { Tooltip } from "@/components/ui/tooltip";

type OverlayText = Record<
  | "menu"
  | "menuLabel"
  | "edit"
  | "copy"
  | "remove"
  | "dialog"
  | "dialogTitle"
  | "dialogBody"
  | "dialogConfirm"
  | "tooltip"
  | "favorite"
  | "close",
  string
>;

export function OverlayExamples({ text }: { text: OverlayText }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Dropdown>
        <DropdownTrigger render={<Button variant="outline" />}>{text.menu}</DropdownTrigger>
        <DropdownContent>
          <DropdownGroup>
            <DropdownLabel>{text.menuLabel}</DropdownLabel>
            <DropdownItem>
              <Pencil aria-hidden="true" />
              {text.edit}
            </DropdownItem>
            <DropdownItem disabled>
              <Link2 aria-hidden="true" />
              {text.copy}
            </DropdownItem>
          </DropdownGroup>
          <DropdownSeparator />
          <DropdownItem tone="danger">
            <Trash2 aria-hidden="true" />
            {text.remove}
          </DropdownItem>
        </DropdownContent>
      </Dropdown>

      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>{text.dialog}</DialogTrigger>
        <DialogContent closeLabel={text.close}>
          <DialogTitle>{text.dialogTitle}</DialogTitle>
          <DialogDescription>{text.dialogBody}</DialogDescription>
          <DialogFooter>
            <DialogClose render={<Button />}>{text.dialogConfirm}</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Tooltip content={text.tooltip}>
        <IconButton label={text.favorite} variant="outline">
          <Heart aria-hidden="true" />
        </IconButton>
      </Tooltip>
    </div>
  );
}
