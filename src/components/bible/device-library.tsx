"use client";

import { Star } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";
import { ButtonLink } from "@/components/shared/button-link";
import { RelativeTime } from "@/components/social/relative-time";
import { Link } from "@/i18n/navigation";
import type { BookId } from "@/lib/bible/books";
import { emptyLibrary, normalizeLibrary, withFavorite, withRecent, type DeviceLibrary } from "@/lib/bible/device";
import { bookLabel, referenceLabel } from "@/lib/bible/labels";
import { passagePath } from "@/lib/bible/reference";
import { cn } from "@/lib/utils";
import { BibleLink } from "./bible-link";

const LIBRARY_KEY = "oic-bible-library";

let current: DeviceLibrary | null = null;
const listeners = new Set<() => void>();

function read(): DeviceLibrary {
  if (!current) {
    try {
      current = normalizeLibrary(JSON.parse(window.localStorage.getItem(LIBRARY_KEY) ?? "null"));
    } catch {
      current = emptyLibrary;
    }
  }
  return current;
}

function store(next: DeviceLibrary) {
  current = next;
  try {
    window.localStorage.setItem(LIBRARY_KEY, JSON.stringify(next));
  } catch {
    // Storage may be blocked; the list then lasts until the page closes.
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== LIBRARY_KEY && event.key !== null) return;
    current = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const useDeviceLibrary = () => useSyncExternalStore(subscribe, read, () => emptyLibrary);

/** Remember a chapter a visitor opened. Members' history is kept in their account instead. */
export const rememberChapter = (translation: string, book: BookId, chapter: number) =>
  store(withRecent(read(), { translation, book, chapter, openedAt: new Date().toISOString() }));

const panel = "rounded-2xl border border-line bg-white p-6 shadow-soft";
const heading = "font-heading text-lg font-bold text-navy";

/** Where a visitor left off on this device; `fallback` until there is something. */
export function ContinueOnDevice({ fallback }: { fallback: React.ReactNode }) {
  const t = useTranslations("BibleReader.library");
  const tBooks = useTranslations("BibleBooks");
  const last = useDeviceLibrary().recent[0];
  if (!last) return fallback;
  const reference = referenceLabel(tBooks, last.book, last.chapter);
  return (
    <section aria-labelledby="continue-reading" className={panel}>
      <h2 id="continue-reading" className={heading}>
        {t("continue")}
      </h2>
      <p className="mt-1.5 leading-7 text-slate">{t("continueAt", { reference })}</p>
      <ButtonLink href={passagePath(last.translation, last.book, last.chapter)} size="default" arrow className="mt-4">
        {reference}
      </ButtonLink>
    </section>
  );
}

/** A visitor's last chapters, with a way to clear them. */
export function RecentOnDevice() {
  const t = useTranslations("BibleReader.library");
  const tBooks = useTranslations("BibleBooks");
  const library = useDeviceLibrary();
  if (library.recent.length === 0) return null;
  return (
    <section aria-labelledby="recent-chapters" className={panel}>
      <div className="flex items-center justify-between gap-4">
        <h2 id="recent-chapters" className={heading}>
          {t("recent")}
        </h2>
        <button
          type="button"
          onClick={() => store({ ...library, recent: [] })}
          className="-my-2 inline-flex h-11 items-center font-heading text-sm font-semibold text-blue underline underline-offset-4"
        >
          {t("clear")}
        </button>
      </div>
      <p className="mt-1 text-sm text-slate">{t("onDevice")}</p>
      <ul className="mt-3 divide-y divide-line">
        {library.recent.map((item) => (
          <li key={`${item.book}.${item.chapter}`} className="flex items-center justify-between gap-4 py-2.5">
            <Link
              href={passagePath(item.translation, item.book, item.chapter)}
              className="font-heading font-semibold text-navy hover:underline"
            >
              {referenceLabel(tBooks, item.book, item.chapter)}
            </Link>
            <RelativeTime value={item.openedAt} className="text-sm text-slate" />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The books marked with a star on this device. */
export function FavoriteBooks() {
  const t = useTranslations("BibleReader.library");
  const tBooks = useTranslations("BibleBooks");
  const { favorites } = useDeviceLibrary();
  return (
    <section aria-labelledby="favorite-books" className={panel}>
      <h2 id="favorite-books" className={heading}>
        {t("favorites")}
      </h2>
      {favorites.length === 0 ? (
        <p className="mt-1.5 leading-7 text-slate">{t("favoritesEmpty")}</p>
      ) : (
        <>
          <p className="mt-1 text-sm text-slate">{t("onDevice")}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {favorites.map((book) => (
              <li key={book}>
                <BibleLink
                  book={book}
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-white px-4 font-heading text-sm font-semibold text-navy transition-colors hover:border-navy/30"
                >
                  <Star aria-hidden="true" className="size-4 fill-gold text-gold" />
                  {bookLabel(tBooks, book)}
                </BibleLink>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

/** Star on a book's page. */
export function FavoriteBookButton({ book }: { book: BookId }) {
  const t = useTranslations("BibleReader.library");
  const library = useDeviceLibrary();
  const on = library.favorites.includes(book);
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => store(withFavorite(library, book, !on))}
      className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-line bg-white px-4 font-heading text-sm font-semibold text-navy transition-colors hover:border-navy/30"
    >
      <Star aria-hidden="true" className={cn("size-4.5", on ? "fill-gold text-gold" : "text-slate")} />
      {t("favorite")}
    </button>
  );
}
