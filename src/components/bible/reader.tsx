"use client";

import { ALargeSmall, Bookmark, Check, ChevronDown, ChevronLeft, ChevronRight, LibraryBig, NotebookPen } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Suspense, use, useEffect, useId, useRef, useState } from "react";
import { ConfirmDialog } from "@/components/social/confirm-dialog";
import { RelativeTime } from "@/components/social/relative-time";
import { getPathname, Link, useRouter } from "@/i18n/navigation";
import {
  createNoteAction,
  deleteSavedAction,
  recordOpenedAction,
  savePreferencesAction,
  setBookmarkAction,
  setHighlightAction,
  setProgressAction,
  updateNoteAction,
} from "@/lib/bible/actions";
import type { BookId } from "@/lib/bible/books";
import type { HighlightColor, ProgressStatus, ReaderPreferences } from "@/lib/bible/constants";
import { referenceLabel } from "@/lib/bible/labels";
import { bibleRoutes } from "@/lib/bible/paths";
import { passagePath } from "@/lib/bible/reference";
import type { BibleErrorKey, ChapterBlock, ChapterUserData, NoteView, TranslationInfo } from "@/lib/bible/types";
import { authRoutes } from "@/lib/site";
import { cn } from "@/lib/utils";
import { rememberChapter } from "./device-library";
import { NoteDialog, type NoteText } from "./note-dialog";
import { PassagePicker } from "./passage-picker";
import { storePreferences, useReaderPreferences } from "./preferences";
import { PreferencesScript } from "./preferences-script";
import { ReaderSettings } from "./reader-settings";
import { ReadingProgress } from "./reading-progress";
import { createVersePostPath, shareText, shareVerse } from "./share";
import { VerseMenu } from "./verse-menu";

type Place = { book: BookId; chapter: number };
type NoteEditor = { verse: number | null; note: NoteView | null };

/** Hands the member's data to the reader once it has streamed in. */
function UserDataLoader({
  promise,
  onLoad,
}: {
  promise: Promise<ChapterUserData | null>;
  onLoad: (data: ChapterUserData | null) => void;
}) {
  const data = use(promise);
  const callback = useRef(onLoad);
  useEffect(() => {
    callback.current(data);
  }, [data]);
  return null;
}

const barButton =
  "inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-2.5 font-heading text-sm font-semibold text-(--reader-strong) transition-colors hover:bg-(--reader-panel) focus-visible:ring-3 focus-visible:ring-(--reader-accent)/50 focus-visible:outline-none";

/**
 * The Bible reader. The chapter itself is part of the page's HTML; the
 * member's own highlights, bookmarks and notes are added when they arrive,
 * so reading never waits for them and visitors get the same text.
 */
export function Reader({
  translation,
  translations,
  book,
  chapter,
  blocks,
  omitted,
  previous,
  next,
  userData,
}: {
  translation: TranslationInfo;
  translations: TranslationInfo[];
  book: BookId;
  chapter: number;
  blocks: ChapterBlock[];
  /** Verse numbers this translation leaves out. */
  omitted: number[];
  previous: Place | null;
  next: Place | null;
  userData: Promise<ChapterUserData | null>;
}) {
  const t = useTranslations("BibleReader");
  const tBooks = useTranslations("BibleBooks");
  const locale = useLocale();
  const router = useRouter();
  const settingsId = useId();
  const textRef = useRef<HTMLDivElement>(null);
  const preferences = useReaderPreferences();

  const [account, setAccount] = useState<"loading" | "guest" | "member">("loading");
  const [highlights, setHighlights] = useState<Record<number, HighlightColor>>({});
  const [bookmarks, setBookmarks] = useState<number[]>([]);
  const [notes, setNotes] = useState<NoteView[]>([]);
  const [progress, setProgress] = useState<ProgressStatus | null>(null);

  const [selected, setSelected] = useState<{ verse: number; keyboard: boolean } | null>(null);
  const [linked, setLinked] = useState<number | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [editor, setEditor] = useState<NoteEditor | null>(null);
  const [deleting, setDeleting] = useState<NoteView | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);

  const title = referenceLabel(tBooks, book, chapter);
  const label = (verse: number) => referenceLabel(tBooks, book, chapter, verse);
  const at = (verse: number) => ({ translation: translation.id, book, chapter, verse });
  const path = passagePath(translation.id, book, chapter);

  const say = (text: string) => setMessage({ text, error: false });
  const sayError = (error: BibleErrorKey) => setMessage({ text: t(`errors.${error}`), error: true });

  function onUserData(data: ChapterUserData | null) {
    if (!data) {
      setAccount("guest");
      // Visitors keep their place in this browser only.
      rememberChapter(translation.id, book, chapter);
      return;
    }
    setAccount("member");
    setHighlights(data.highlights);
    setBookmarks(data.bookmarks);
    setNotes(data.notes);
    setProgress(data.progress);
    if (data.preferences) storePreferences(data.preferences);
    if (data.failed) setMessage({ text: t("messages.loadFailed"), error: true });
    // Opening is recorded from the page itself, so a prefetch never counts.
    void recordOpenedAction({ translation: translation.id, book, chapter }).catch(() => undefined);
  }

  // Mark the verse named in the address (#v16).
  useEffect(() => {
    const update = () => {
      const match = window.location.hash.match(/^#v(\d{1,3})$/);
      setLinked(match ? Number(match[1]) : null);
    };
    update();
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);

  const selectedVerse = selected?.verse ?? null;
  useEffect(() => {
    if (selectedVerse === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented || document.querySelector("[role=dialog]")) return;
      setSelected(null);
      document.querySelector<HTMLElement>(`#v${selectedVerse} button`)?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedVerse]);

  // Messages disappear on their own; errors stay until the next action.
  useEffect(() => {
    if (!message || message.error) return;
    const timer = setTimeout(() => setMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [message]);

  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  function changePreferences(nextPreferences: ReaderPreferences) {
    storePreferences(nextPreferences);
    if (account !== "member") return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      void savePreferencesAction(nextPreferences).then(
        (result) => !result.ok && sayError(result.error),
        () => sayError("generic"),
      );
    }, 500);
  }

  /** Show a change at once and take it back if the server refuses. */
  async function optimistic(
    apply: () => void,
    revert: () => void,
    run: () => Promise<{ ok: true } | { ok: false; error: BibleErrorKey }>,
    success: string,
  ) {
    apply();
    try {
      const result = await run();
      if (result.ok) return say(success);
      revert();
      sayError(result.error);
    } catch {
      revert();
      sayError("generic");
    }
  }

  function highlight(verse: number, color: HighlightColor | null) {
    const before = highlights[verse];
    const put = (value: HighlightColor | null | undefined) =>
      setHighlights((current) => {
        const copy = { ...current };
        if (value) copy[verse] = value;
        else delete copy[verse];
        return copy;
      });
    void optimistic(
      () => put(color),
      () => put(before),
      () => setHighlightAction(at(verse), color),
      t(color ? "messages.highlighted" : "messages.highlightRemoved"),
    );
  }

  function toggleBookmark(verse: number) {
    const saved = !bookmarks.includes(verse);
    const put = (on: boolean) =>
      setBookmarks((current) => (on ? [...current.filter((v) => v !== verse), verse] : current.filter((v) => v !== verse)));
    void optimistic(
      () => put(saved),
      () => put(!saved),
      () => setBookmarkAction(at(verse), saved),
      t(saved ? "messages.bookmarked" : "messages.bookmarkRemoved"),
    );
  }

  function changeProgress(status: ProgressStatus | null) {
    const before = progress;
    void optimistic(
      () => setProgress(status),
      () => setProgress(before),
      () => setProgressAction({ book, chapter }, status),
      t(
        status === "completed"
          ? "messages.markedCompleted"
          : status === "read"
            ? "messages.markedRead"
            : "messages.progressUndone",
      ),
    );
  }

  async function saveNote(text: NoteText): Promise<BibleErrorKey | null> {
    if (!editor) return null;
    if (editor.note) {
      const { id } = editor.note;
      const result = await updateNoteAction(id, text);
      if (!result.ok) return result.error;
      setNotes((list) =>
        list.map((n) => (n.id === id ? { ...n, title: result.title, content: result.content, updatedAt: result.updatedAt } : n)),
      );
    } else {
      const result = await createNoteAction({ translation: translation.id, book, chapter, verse: editor.verse, ...text });
      if (!result.ok) return result.error;
      setNotes((list) => [...list, result.note]);
    }
    say(t("messages.noteSaved"));
    return null;
  }

  async function deleteNote(note: NoteView) {
    setBusy(true);
    try {
      const result = await deleteSavedAction("note", note.id);
      if (result.ok || result.error === "notFound") {
        setNotes((list) => list.filter((n) => n.id !== note.id));
        say(t("messages.noteDeleted"));
      } else sayError(result.error);
    } catch {
      sayError("generic");
    }
    setBusy(false);
    setDeleting(null);
  }

  const verseText = (verse: number) =>
    blocks
      .flatMap((b) => ("v" in b ? b.v : []))
      .filter(([n]) => n === verse)
      .map(([, text]) => text)
      .join(" ");

  const shared = (verse: number) => ({
    reference: label(verse),
    text: verseText(verse),
    abbreviation: translation.abbreviation,
    attribution: translation.attribution,
  });

  async function copy(text: string, success: string) {
    try {
      await navigator.clipboard.writeText(text);
      say(success);
    } catch {
      setMessage({ text: t("messages.copyFailed"), error: true });
    }
  }

  async function share(verse: number) {
    const href = getPathname({ href: passagePath(translation.id, book, chapter, verse), locale });
    const result = await shareVerse({ ...shared(verse), url: `${window.location.origin}${href}` });
    if (result === "copied") say(t("messages.copiedLink"));
    if (result === "failed") setMessage({ text: t("messages.copyFailed"), error: true });
  }

  const noted = new Set(notes.map((n) => n.verse));
  const started = new Set<number>();

  const chapterLink = (place: Place, direction: "previous" | "next", className: string, content: React.ReactNode) => (
    <Link
      href={passagePath(translation.id, place.book, place.chapter)}
      rel={direction === "previous" ? "prev" : "next"}
      aria-label={t(`bar.${direction}`, { reference: referenceLabel(tBooks, place.book, place.chapter) })}
      className={className}
    >
      {content}
    </Link>
  );

  return (
    <div
      className="bible-reader"
      data-theme={preferences.theme}
      data-size={preferences.fontSize}
      data-spacing={preferences.lineSpacing}
      data-width={preferences.width}
      suppressHydrationWarning
    >
      <PreferencesScript />
      <Suspense fallback={null}>
        <UserDataLoader promise={userData} onLoad={onUserData} />
      </Suspense>

      <div className="sticky top-18 z-30 border-b border-(--reader-line) bg-(--reader-bg)">
        <div role="group" aria-label={t("bar.label")} className="mx-auto flex h-14 max-w-5xl items-center gap-1 px-2 sm:px-4">
          <Link href={bibleRoutes.home} aria-label={t("bar.home")} className={cn(barButton, "hidden sm:inline-flex")}>
            <LibraryBig aria-hidden="true" className="size-5" />
          </Link>
          {previous ? (
            chapterLink(previous, "previous", barButton, <ChevronLeft aria-hidden="true" className="size-5" />)
          ) : (
            <span className="w-11" />
          )}
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            aria-haspopup="dialog"
            aria-label={t("bar.choose", { reference: title })}
            className={cn(barButton, "min-w-0 flex-1 sm:flex-none sm:px-4")}
          >
            <span className="truncate">{title}</span>
            <ChevronDown aria-hidden="true" className="size-4 shrink-0" />
          </button>
          {next ? (
            chapterLink(next, "next", barButton, <ChevronRight aria-hidden="true" className="size-5" />)
          ) : (
            <span className="w-11" />
          )}
          <span className="hidden flex-1 sm:block" />
          <label className="sr-only" htmlFor={`${settingsId}-translation`}>
            {t("bar.translation")}
          </label>
          <select
            id={`${settingsId}-translation`}
            value={translation.id}
            onChange={(e) => {
              changePreferences({ ...preferences, translation: e.target.value });
              router.push(passagePath(e.target.value, book, chapter));
            }}
            className="h-10 max-w-28 rounded-full border border-(--reader-line) bg-(--reader-bg) px-3 font-heading text-sm font-semibold text-(--reader-strong) outline-none focus-visible:ring-3 focus-visible:ring-(--reader-accent)/50"
          >
            {translations.map((item) => (
              <option key={item.id} value={item.id} title={item.name}>
                {item.abbreviation}
              </option>
            ))}
          </select>
          <button
            type="button"
            aria-expanded={settingsOpen}
            aria-controls={settingsId}
            aria-label={t("bar.settings")}
            onClick={() => setSettingsOpen((open) => !open)}
            className={barButton}
          >
            <ALargeSmall aria-hidden="true" className="size-6" />
          </button>
        </div>
        {settingsOpen && (
          <ReaderSettings
            id={settingsId}
            preferences={preferences}
            onChange={changePreferences}
            savedToAccount={account === "member"}
          />
        )}
        <ReadingProgress target={textRef} />
      </div>

      <article className="bible-page px-5 pt-10 pb-16 sm:px-8 sm:pt-14">
        <h1 className="text-3xl font-extrabold text-(--reader-strong) sm:text-4xl">{title}</h1>
        <p className="mt-2 text-sm text-(--reader-muted)">{translation.name}</p>

        <div ref={textRef} lang={translation.languageCode} className="bible-text mt-8">
          {blocks.map((block, i) => {
            if ("t" in block) {
              return (
                <p key={i} data-style={block.s}>
                  {block.t}
                </p>
              );
            }
            return (
              <p key={i} data-style={block.s} data-gap={block.g}>
                {block.v.map(([verse, text], j) => {
                  const first = !started.has(verse);
                  started.add(verse);
                  const color = highlights[verse];
                  const saved = bookmarks.includes(verse);
                  const hasNote = noted.has(verse);
                  const isSelected = selectedVerse === verse;
                  return (
                    <span
                      key={j}
                      id={first ? `v${verse}` : undefined}
                      data-verse={verse}
                      data-highlight={color}
                      data-selected={isSelected || undefined}
                      data-linked={linked === verse || undefined}
                      onClick={() => {
                        // Leave text selection alone.
                        if (window.getSelection()?.isCollapsed === false) return;
                        setSelected(isSelected ? null : { verse, keyboard: false });
                      }}
                    >
                      {first && (
                        <button
                          type="button"
                          aria-pressed={isSelected}
                          aria-label={[
                            t("verse.label", { verse }),
                            color && t("verse.highlighted", { color: t(`colors.${color}`) }),
                            saved && t("verse.bookmarked"),
                            hasNote && t("verse.hasNote"),
                          ]
                            .filter(Boolean)
                            .join(", ")}
                          onClick={(event) => {
                            event.stopPropagation();
                            // A click made with the keyboard has no pointer detail.
                            setSelected(isSelected ? null : { verse, keyboard: event.detail === 0 });
                          }}
                        >
                          {verse}
                          {saved && <Bookmark aria-hidden="true" />}
                          {hasNote && <NotebookPen aria-hidden="true" />}
                        </button>
                      )}
                      {text}
                      {j < block.v.length - 1 ? " " : null}
                    </span>
                  );
                })}
              </p>
            );
          })}
        </div>

        {omitted.length > 0 && (
          <p className="mt-8 text-sm leading-6 text-(--reader-muted)">
            {t("omitted", { count: omitted.length, verses: omitted.join(", ") })}
          </p>
        )}

        {account === "member" && (
          <section
            aria-labelledby={`${settingsId}-progress`}
            className="mt-12 rounded-2xl border border-(--reader-line) bg-(--reader-panel) p-5 sm:p-6"
          >
            <h2 id={`${settingsId}-progress`} className="text-lg font-bold text-(--reader-strong)">
              {t("progress.title")}
            </h2>
            <p className="mt-1 text-sm leading-6 text-(--reader-muted)">
              {t(progress === "read" ? "progress.completedHint" : "progress.hint")}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {progress && (
                <span className="inline-flex h-11 items-center gap-2 rounded-full bg-(--reader-strong) px-5 font-heading text-sm font-semibold text-(--reader-bg)">
                  <Check aria-hidden="true" className="size-4" />
                  {t(`progress.${progress}`)}
                </span>
              )}
              {!progress && (
                <button type="button" onClick={() => changeProgress("read")} className={cn(barButton, "border border-(--reader-line) px-5")}>
                  {t("progress.markRead")}
                </button>
              )}
              {progress !== "completed" && (
                <button type="button" onClick={() => changeProgress("completed")} className={cn(barButton, "border border-(--reader-line) px-5")}>
                  {t("progress.markCompleted")}
                </button>
              )}
              {progress && (
                <button type="button" onClick={() => changeProgress(null)} className={cn(barButton, "px-4 underline underline-offset-4")}>
                  {t("progress.undo")}
                </button>
              )}
            </div>
          </section>
        )}

        {account === "member" && (
          <section aria-labelledby={`${settingsId}-notes`} className="mt-10">
            <h2 id={`${settingsId}-notes`} className="text-lg font-bold text-(--reader-strong)">
              {t("notes.title")}
            </h2>
            <p className="mt-1 text-sm text-(--reader-muted)">{t("notes.private")}</p>
            {notes.length > 0 && (
              <ul className="mt-4 space-y-3">
                {notes.map((note) => (
                  <li key={note.id} className="rounded-2xl border border-(--reader-line) p-5">
                    <p className="font-heading text-sm font-bold text-(--reader-accent)">
                      {note.verse ? <a href={`#v${note.verse}`}>{label(note.verse)}</a> : t("notes.wholeChapter")}
                    </p>
                    {note.title && <h3 className="mt-1 font-bold text-(--reader-strong)">{note.title}</h3>}
                    <p className="mt-2 leading-7 break-words whitespace-pre-line">{note.content}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-1">
                      <span className="mr-auto text-sm text-(--reader-muted)">
                        {t("notes.updated")} <RelativeTime value={note.updatedAt} />
                      </span>
                      <button type="button" className={barButton} onClick={() => setEditor({ verse: note.verse, note })}>
                        {t("notes.edit")}
                      </button>
                      <button type="button" className={barButton} onClick={() => setDeleting(note)}>
                        {t("notes.delete")}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <button
              type="button"
              onClick={() => setEditor({ verse: null, note: null })}
              className={cn(barButton, "mt-4 border border-(--reader-line) px-5")}
            >
              <NotebookPen aria-hidden="true" className="size-4" />
              {t("notes.addChapter")}
            </button>
          </section>
        )}

        {account === "guest" && (
          <p className="mt-12 rounded-2xl border border-(--reader-line) bg-(--reader-panel) p-5 leading-7">
            {t.rich("progress.guest", {
              link: (chunks) => (
                <Link href={authRoutes.register} className="font-semibold text-(--reader-accent) underline underline-offset-4">
                  {chunks}
                </Link>
              ),
            })}
          </p>
        )}

        <nav aria-label={t("bar.label")} className="mt-12 grid grid-cols-2 gap-3 border-t border-(--reader-line) pt-6">
          {(["previous", "next"] as const).map((direction) => {
            const place = direction === "previous" ? previous : next;
            if (!place) return <span key={direction} />;
            return (
              <div key={direction} className={direction === "next" ? "text-right" : undefined}>
                {chapterLink(
                  place,
                  direction,
                  "inline-block rounded-xl px-3 py-2 font-heading hover:bg-(--reader-panel) focus-visible:ring-3 focus-visible:ring-(--reader-accent)/50 focus-visible:outline-none",
                  <>
                    <span className="block text-sm text-(--reader-muted)">{t(`bar.${direction}Short`)}</span>
                    <span className="block font-bold text-(--reader-strong)">
                      {referenceLabel(tBooks, place.book, place.chapter)}
                    </span>
                  </>,
                )}
              </div>
            );
          })}
        </nav>

        <p className="mt-10 text-sm leading-6 text-(--reader-muted)">
          {translation.attribution}{" "}
          <Link href={bibleRoutes.translations} className="underline underline-offset-4">
            {t("aboutTranslation")}
          </Link>
        </p>
      </article>

      <div
        role="status"
        aria-live="polite"
        className={cn(
          "pointer-events-none fixed inset-x-4 top-36 z-50 mx-auto w-fit max-w-md rounded-full px-5 py-2.5 text-center text-sm font-medium shadow-lift",
          message ? (message.error ? "rounded-2xl bg-destructive text-white" : "bg-navy-deep text-white ring-1 ring-white/20") : "sr-only",
        )}
      >
        {message?.text}
      </div>

      {selectedVerse !== null && (
        <>
          <VerseMenu
            reference={label(selectedVerse)}
            path={passagePath(translation.id, book, chapter, selectedVerse)}
            account={account}
            color={highlights[selectedVerse] ?? null}
            bookmarked={bookmarks.includes(selectedVerse)}
            canCopy={translation.canCopy}
            canShare={translation.canShare}
            postHref={createVersePostPath(translation.id, book, chapter, selectedVerse)}
            focusOnOpen={selected?.keyboard ?? false}
            onHighlight={(color) => highlight(selectedVerse, color)}
            onBookmark={() => toggleBookmark(selectedVerse)}
            onNote={() => setEditor({ verse: selectedVerse, note: null })}
            onCopyReference={() => copy(`${label(selectedVerse)} (${translation.abbreviation})`, t("messages.copiedReference"))}
            onCopyText={() => copy(shareText(shared(selectedVerse)), t("messages.copiedText"))}
            onShare={() => void share(selectedVerse)}
            onClose={() => setSelected(null)}
          />
          {/* Room to scroll the last verses above the menu. */}
          <div aria-hidden="true" className="h-40" />
        </>
      )}

      {pickerOpen && (
        <PassagePicker
          open
          onOpenChange={setPickerOpen}
          translation={translation.id}
          book={book}
          chapter={chapter}
          key={path}
        />
      )}
      {editor && (
        <NoteDialog
          key={editor.note?.id ?? `new-${editor.verse}`}
          reference={editor.verse ? label(editor.verse) : title}
          initial={editor.note}
          onClose={() => setEditor(null)}
          onSave={saveNote}
        />
      )}
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={t("notes.deleteTitle")}
        description={t("notes.deleteText")}
        confirmLabel={t("notes.delete")}
        pending={busy}
        onConfirm={() => deleting && void deleteNote(deleting)}
      />
    </div>
  );
}
