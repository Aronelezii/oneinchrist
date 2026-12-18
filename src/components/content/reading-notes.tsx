"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { deviceLimits, itemKey, withNote } from "@/lib/content/device";
import type { ContentKind } from "@/lib/content/types";
import { updateDevice, useReadingDevice } from "./reading-store";

/** A personal note on a piece, kept in this browser only. */
export function ReadingNotes({ kind, slug }: { kind: ContentKind; slug: string }) {
  const t = useTranslations("Reading.notes");
  const key = itemKey({ kind, slug });
  const note = useReadingDevice().notes[key] ?? "";
  /** Null while the text is the same as what is kept. */
  const [draft, setDraft] = useState<string | null>(null);
  const [status, setStatus] = useState<"saved" | "deleted" | "notStored" | null>(null);

  const keep = (text: string) => {
    const kept = updateDevice((device) => withNote(device, key, text));
    setDraft(null);
    setStatus(!text.trim() ? "deleted" : kept ? "saved" : "notStored");
  };

  return (
    <section
      id="notes"
      aria-labelledby="notes-title"
      className="scroll-mt-36 rounded-2xl border border-line bg-white p-6 shadow-soft sm:p-8 print:hidden"
    >
      <h2 id="notes-title" className="text-xl font-bold text-navy">
        {t("title")}
      </h2>
      <p id="notes-about" className="mt-2 text-[0.95rem] leading-7 text-slate">
        {t("about")}
      </p>
      <form
        className="mt-4"
        onSubmit={(event) => {
          event.preventDefault();
          keep(draft ?? note);
        }}
      >
        <label htmlFor="reading-note" className="sr-only">
          {t("label")}
        </label>
        <Textarea
          id="reading-note"
          value={draft ?? note}
          maxLength={deviceLimits.note}
          aria-describedby="notes-about"
          placeholder={t("placeholder")}
          onChange={(event) => {
            setDraft(event.target.value);
            setStatus(null);
          }}
          className="min-h-32 rounded-xl bg-canvas px-4 py-3 leading-7 md:text-base"
        />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={draft === null || draft.trim() === note}>
            {t("save")}
          </Button>
          {note && (
            <Button type="button" variant="ghost" onClick={() => keep("")}>
              {t("delete")}
            </Button>
          )}
          <p role="status" className="text-sm text-slate">
            {status && t(status)}
          </p>
        </div>
      </form>
    </section>
  );
}
