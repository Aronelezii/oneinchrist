"use client";

import { Check, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { ConfirmDialog } from "@/components/social/confirm-dialog";
import { RelativeTime } from "@/components/social/relative-time";
import { Button } from "@/components/ui/button";
import { Link, useRouter } from "@/i18n/navigation";
import {
  clearHistoryAction,
  deleteSavedAction,
  labelBookmarkAction,
  setHighlightAction,
  updateNoteAction,
} from "@/lib/bible/actions";
import { bibleLimits, highlightColors, type HighlightColor } from "@/lib/bible/constants";
import { referenceLabel } from "@/lib/bible/labels";
import { passagePath } from "@/lib/bible/reference";
import type { BibleErrorKey, BookmarkView, HighlightView, HistoryView, NoteView } from "@/lib/bible/types";
import { cn } from "@/lib/utils";
import { NoteDialog } from "./note-dialog";

const cardClass = "rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6";
const textButton =
  "inline-flex h-10 items-center gap-1.5 rounded-full px-3 font-heading text-sm font-semibold text-slate transition-colors hover:bg-canvas hover:text-navy focus-visible:ring-3 focus-visible:ring-blue/40 focus-visible:outline-none disabled:opacity-50";

type Result = { ok: true } | { ok: false; error: BibleErrorKey };

/** Runs an action, then reloads the list from the server. */
function useChange() {
  const t = useTranslations("BibleReader.errors");
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<Result>) {
    setPending(true);
    setError(null);
    let ok = false;
    try {
      const result = await action();
      // An item that is already gone is as good as deleted.
      ok = result.ok || result.error === "notFound";
      if (!result.ok) setError(t(result.error));
    } catch {
      setError(t("generic"));
    }
    setPending(false);
    if (ok) router.refresh();
    return ok;
  }
  return { run, pending, error };
}

const ErrorText = ({ children }: { children: string | null }) =>
  children ? (
    <p role="alert" className="mt-3 text-sm font-medium text-destructive">
      {children}
    </p>
  ) : null;

function SavedVerse({ item }: { item: Pick<BookmarkView, "translation" | "book" | "chapter" | "verse" | "text"> }) {
  const t = useTranslations("BibleReader.lists");
  const tBooks = useTranslations("BibleBooks");
  return (
    <>
      <h2 className="font-heading font-bold text-navy">
        <Link href={passagePath(item.translation, item.book, item.chapter, item.verse)} className="hover:underline">
          {referenceLabel(tBooks, item.book, item.chapter, item.verse)}
        </Link>
      </h2>
      {item.text ? (
        <p className="mt-2 font-serif text-[1.08rem] leading-8 text-ink">{item.text}</p>
      ) : (
        <p className="mt-2 text-sm text-slate">{t("textUnavailable")}</p>
      )}
    </>
  );
}

export function BookmarkList({ items }: { items: BookmarkView[] }) {
  return (
    <ul className="space-y-4">
      {items.map((item) => (
        <BookmarkItem key={item.id} item={item} />
      ))}
    </ul>
  );
}

function BookmarkItem({ item }: { item: BookmarkView }) {
  const t = useTranslations("BibleReader.lists");
  const tBooks = useTranslations("BibleBooks");
  const id = useId();
  const { run, pending, error } = useChange();
  const [editing, setEditing] = useState(false);
  const [label, setLabel] = useState(item.label ?? "");

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (await run(() => labelBookmarkAction(item.id, label))) setEditing(false);
  }

  return (
    <li className={cardClass}>
      {item.label && !editing && (
        <p className="mb-2 inline-flex rounded-full bg-gold-soft/60 px-3 py-1 font-heading text-xs font-semibold text-[#6b531c]">
          {item.label}
        </p>
      )}
      <SavedVerse item={item} />
      {editing && (
        <form onSubmit={save} className="mt-4 flex flex-wrap items-end gap-2">
          <div className="min-w-0 flex-1">
            <label htmlFor={id} className="text-sm font-semibold text-navy">
              {t("label")}
            </label>
            <input
              id={id}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              maxLength={bibleLimits.bookmarkLabel}
              autoFocus
              className="mt-1 h-11 w-full rounded-xl border border-input bg-white px-4 text-[0.95rem] outline-none focus-visible:border-blue focus-visible:ring-3 focus-visible:ring-blue/20"
            />
          </div>
          <Button type="submit" disabled={pending}>
            {t("saveLabel")}
          </Button>
          <Button type="button" variant="outline" onClick={() => setEditing(false)}>
            {t("cancel")}
          </Button>
        </form>
      )}
      <div className="-mx-2 mt-3 flex flex-wrap items-center gap-1">
        <span className="mr-auto px-2 text-sm text-slate">
          <RelativeTime value={item.createdAt} />
        </span>
        {!editing && (
          <button type="button" className={textButton} onClick={() => setEditing(true)}>
            {t(item.label ? "editLabel" : "addLabel")}
          </button>
        )}
        <button
          type="button"
          className={textButton}
          disabled={pending}
          aria-label={t("removeBookmark", { reference: referenceLabel(tBooks, item.book, item.chapter, item.verse) })}
          onClick={() => run(() => deleteSavedAction("bookmark", item.id))}
        >
          <Trash2 aria-hidden="true" className="size-4" />
          {t("remove")}
        </button>
      </div>
      <ErrorText>{error}</ErrorText>
    </li>
  );
}

export function HighlightList({ items }: { items: HighlightView[] }) {
  return (
    <ul className="space-y-4">
      {items.map((item) => (
        <HighlightItem key={item.id} item={item} />
      ))}
    </ul>
  );
}

function HighlightItem({ item }: { item: HighlightView }) {
  const t = useTranslations("BibleReader");
  const tBooks = useTranslations("BibleBooks");
  const { run, pending, error } = useChange();
  const setColor = (color: HighlightColor) =>
    run(() =>
      setHighlightAction(
        { translation: item.translation, book: item.book, chapter: item.chapter, verse: item.verse },
        color,
      ),
    );
  return (
    <li className={cn(cardClass, "relative overflow-hidden pl-8 sm:pl-9")}>
      <span aria-hidden="true" data-swatch={item.color} className="absolute inset-y-0 left-0 w-2.5" />
      <span className="sr-only">{t("verse.highlighted", { color: t(`colors.${item.color}`) })}</span>
      <SavedVerse item={item} />
      <div className="-mx-2 mt-3 flex flex-wrap items-center gap-1">
        <div role="group" aria-label={t("menu.highlight")} className="mr-auto flex">
          {highlightColors.map((color) => (
            <button
              key={color}
              type="button"
              disabled={pending}
              aria-pressed={item.color === color}
              aria-label={t("lists.changeColor", { color: t(`colors.${color}`) })}
              onClick={() => item.color !== color && setColor(color)}
              className="flex size-10 items-center justify-center rounded-full focus-visible:ring-3 focus-visible:ring-blue/40 focus-visible:outline-none"
            >
              <span
                data-swatch={color}
                className="flex size-6 items-center justify-center rounded-full border border-ink/15 text-navy-deep"
              >
                {item.color === color && <Check aria-hidden="true" className="size-3.5" />}
              </span>
            </button>
          ))}
        </div>
        <button
          type="button"
          className={textButton}
          disabled={pending}
          aria-label={t("lists.removeHighlight", {
            reference: referenceLabel(tBooks, item.book, item.chapter, item.verse),
          })}
          onClick={() => run(() => deleteSavedAction("highlight", item.id))}
        >
          <Trash2 aria-hidden="true" className="size-4" />
          {t("lists.remove")}
        </button>
      </div>
      <ErrorText>{error}</ErrorText>
    </li>
  );
}

export function NoteList({ items, translation }: { items: NoteView[]; translation: string }) {
  const t = useTranslations("BibleReader");
  const tBooks = useTranslations("BibleBooks");
  const router = useRouter();
  const { run, pending, error } = useChange();
  const [editing, setEditing] = useState<NoteView | null>(null);
  const [deleting, setDeleting] = useState<NoteView | null>(null);
  const reference = (note: NoteView) => referenceLabel(tBooks, note.book, note.chapter, note.verse);

  return (
    <>
      <ErrorText>{error}</ErrorText>
      <ul className="space-y-4">
        {items.map((note) => (
          <li key={note.id} className={cardClass}>
            <p className="font-heading text-sm font-bold text-blue">
              <Link href={passagePath(translation, note.book, note.chapter, note.verse)} className="hover:underline">
                {reference(note)}
              </Link>
            </p>
            {note.title && <h2 className="mt-1 font-heading text-lg font-bold text-navy">{note.title}</h2>}
            <p className="mt-2 leading-7 break-words whitespace-pre-line text-ink">{note.content}</p>
            <div className="-mx-2 mt-3 flex flex-wrap items-center gap-1">
              <span className="mr-auto px-2 text-sm text-slate">
                {t("notes.updated")} <RelativeTime value={note.updatedAt} />
              </span>
              <Link
                href={passagePath(translation, note.book, note.chapter, note.verse)}
                className={textButton}
              >
                {t("lists.open")}
              </Link>
              <button type="button" className={textButton} onClick={() => setEditing(note)}>
                {t("notes.edit")}
              </button>
              <button type="button" className={textButton} onClick={() => setDeleting(note)}>
                {t("notes.delete")}
              </button>
            </div>
          </li>
        ))}
      </ul>
      {editing && (
        <NoteDialog
          key={editing.id}
          reference={reference(editing)}
          initial={editing}
          onClose={() => setEditing(null)}
          onSave={async (text) => {
            const result = await updateNoteAction(editing.id, text);
            if (!result.ok) return result.error;
            router.refresh();
            return null;
          }}
        />
      )}
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={t("notes.deleteTitle")}
        description={t("notes.deleteText")}
        confirmLabel={t("notes.delete")}
        pending={pending}
        onConfirm={async () => {
          if (deleting) await run(() => deleteSavedAction("note", deleting.id));
          setDeleting(null);
        }}
      />
    </>
  );
}

export function HistoryList({ items }: { items: HistoryView[] }) {
  const t = useTranslations("BibleReader");
  const tBooks = useTranslations("BibleBooks");
  const { run, pending, error } = useChange();
  const [clearing, setClearing] = useState(false);
  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button variant="outline" size="sm" onClick={() => setClearing(true)}>
          {t("lists.clear")}
        </Button>
      </div>
      <ErrorText>{error}</ErrorText>
      <ul className="divide-y divide-line rounded-2xl border border-line bg-white shadow-soft">
        {items.map((item) => {
          const reference = referenceLabel(tBooks, item.book, item.chapter);
          return (
            <li key={item.id} className="flex items-center gap-3 py-3 pr-3 pl-5">
              <div className="min-w-0 flex-1">
                <Link
                  href={passagePath(item.translation, item.book, item.chapter)}
                  className="font-heading font-bold text-navy hover:underline"
                >
                  {reference}
                </Link>
                <p className="text-sm text-slate">
                  {t("lists.opened")} <RelativeTime value={item.lastOpenedAt} />
                </p>
              </div>
              {item.status && (
                <span className="rounded-full bg-success/10 px-3 py-1 font-heading text-xs font-semibold text-[#1d6b45]">
                  {t(`progress.${item.status}`)}
                </span>
              )}
              <button
                type="button"
                disabled={pending}
                aria-label={t("lists.removeHistory", { reference })}
                onClick={() => run(() => deleteSavedAction("history", item.id))}
                className={cn(textButton, "w-10 justify-center px-0")}
              >
                <Trash2 aria-hidden="true" className="size-4" />
              </button>
            </li>
          );
        })}
      </ul>
      <ConfirmDialog
        open={clearing}
        onOpenChange={setClearing}
        title={t("lists.clearTitle")}
        description={t("lists.clearText")}
        confirmLabel={t("lists.clear")}
        pending={pending}
        onConfirm={async () => {
          await run(clearHistoryAction);
          setClearing(false);
        }}
      />
    </>
  );
}
