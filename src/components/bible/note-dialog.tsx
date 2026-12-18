"use client";

import { Loader2, Lock } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState, useTransition } from "react";
import { FormAlert } from "@/components/forms/form-alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { bibleLimits } from "@/lib/bible/constants";
import type { BibleErrorKey } from "@/lib/bible/types";

export type NoteText = { title: string; content: string };

const fieldClass =
  "w-full rounded-xl border border-input bg-white px-4 text-[0.95rem] text-ink outline-none transition-[border-color,box-shadow] focus-visible:border-blue focus-visible:ring-3 focus-visible:ring-blue/20";

/**
 * Write or edit a private note. Mount it with a new `key` for each note, so
 * the fields start from that note.
 */
export function NoteDialog({
  reference,
  initial,
  onClose,
  onSave,
}: {
  reference: string;
  /** The note being edited, or null for a new one. */
  initial: NoteText | null;
  onClose: () => void;
  /** Resolves with an error key, or null when the note was saved. */
  onSave: (text: NoteText) => Promise<BibleErrorKey | null>;
}) {
  const t = useTranslations("BibleReader");
  const id = useId();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [content, setContent] = useState(initial?.content ?? "");
  const [error, setError] = useState<BibleErrorKey | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!content.trim()) {
      setError("noteRequired");
      document.getElementById(`${id}-content`)?.focus();
      return;
    }
    startTransition(async () => {
      let result: BibleErrorKey | null;
      try {
        result = await onSave({ title, content });
      } catch {
        result = "generic";
      }
      if (result) setError(result);
      else onClose();
    });
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent closeLabel={t("menu.close")}>
        <DialogTitle>{t(initial ? "notes.editTitle" : "notes.newTitle", { reference })}</DialogTitle>
        <DialogDescription className="flex items-center gap-2 text-sm">
          <Lock aria-hidden="true" className="size-3.5 shrink-0" />
          {t("notes.description")}
        </DialogDescription>
        <form onSubmit={submit} noValidate className="mt-5 space-y-5">
          {error && <FormAlert tone="error">{t(`errors.${error}`)}</FormAlert>}
          <div>
            <label htmlFor={`${id}-title`} className="font-heading text-sm font-bold text-navy">
              {t("notes.titleLabel")} <span className="font-normal text-slate">{t("notes.optional")}</span>
            </label>
            <input
              id={`${id}-title`}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={bibleLimits.noteTitle}
              className={`${fieldClass} mt-2 h-12`}
            />
          </div>
          <div>
            <label htmlFor={`${id}-content`} className="font-heading text-sm font-bold text-navy">
              {t("notes.contentLabel")}
            </label>
            <textarea
              id={`${id}-content`}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={7}
              maxLength={bibleLimits.noteContent}
              aria-invalid={error === "noteRequired" ? true : undefined}
              className={`${fieldClass} mt-2 resize-y py-3 leading-7`}
            />
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose render={<Button type="button" variant="outline" />}>{t("lists.cancel")}</DialogClose>
            <Button type="submit" disabled={pending}>
              {pending && <Loader2 aria-hidden="true" className="animate-spin" />}
              {pending ? t("notes.saving") : t("notes.save")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
