"use client";

import { Bookmark, Copy, Link2, MessageSquarePlus, NotebookPen, Share2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { Link } from "@/i18n/navigation";
import { highlightColors, type HighlightColor } from "@/lib/bible/constants";
import { authRoutes } from "@/lib/site";
import { cn } from "@/lib/utils";

const action =
  "inline-flex h-11 items-center gap-2 rounded-full px-3.5 font-heading text-sm font-semibold whitespace-nowrap text-(--reader-strong) transition-colors hover:bg-(--reader-panel) focus-visible:ring-3 focus-visible:ring-(--reader-accent)/50 focus-visible:outline-none disabled:opacity-50";

/**
 * Actions for the selected verse. A bar at the bottom of the screen, so it
 * never covers the verse or interrupts reading; Escape closes it.
 */
export function VerseMenu({
  reference,
  path,
  account,
  color,
  bookmarked,
  canCopy,
  canShare,
  postHref,
  focusOnOpen,
  onHighlight,
  onBookmark,
  onNote,
  onCopyReference,
  onCopyText,
  onShare,
  onClose,
}: {
  reference: string;
  path: string;
  account: "loading" | "guest" | "member";
  color: HighlightColor | null;
  bookmarked: boolean;
  canCopy: boolean;
  canShare: boolean;
  postHref: string;
  /** Move focus here when the verse was chosen with the keyboard. */
  focusOnOpen: boolean;
  onHighlight: (color: HighlightColor | null) => void;
  onBookmark: () => void;
  onNote: () => void;
  onCopyReference: () => void;
  onCopyText: () => void;
  onShare: () => void;
  onClose: () => void;
}) {
  const t = useTranslations("BibleReader");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (focusOnOpen) ref.current?.focus();
  }, [focusOnOpen, reference]);

  return (
    <div
      ref={ref}
      role="region"
      aria-label={t("menu.label", { reference })}
      tabIndex={-1}
      className="fixed inset-x-0 bottom-0 z-40 rounded-t-2xl border border-(--reader-line) bg-(--reader-bg) px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] text-(--reader-text) shadow-lift outline-none sm:inset-x-4 sm:bottom-4 sm:mx-auto sm:max-w-2xl sm:rounded-2xl sm:pb-3"
    >
      <div className="flex flex-wrap items-center gap-x-3">
        <p className="min-w-0 flex-1 truncate font-heading font-bold text-(--reader-strong)">{reference}</p>
        {account === "member" && (
          <div role="group" aria-label={t("menu.highlight")} className="order-1 -mx-1 flex w-full items-center sm:order-none sm:mx-0 sm:w-auto">
            {highlightColors.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={color === c}
                aria-label={color === c ? t("menu.removeHighlight") : t("menu.highlightColor", { color: t(`colors.${c}`) })}
                title={color === c ? t("menu.removeHighlight") : t("menu.highlightColor", { color: t(`colors.${c}`) })}
                onClick={() => onHighlight(color === c ? null : c)}
                className="flex size-10 items-center justify-center rounded-full focus-visible:ring-3 focus-visible:ring-(--reader-accent)/50 focus-visible:outline-none"
              >
                <span
                  data-swatch={c}
                  className={cn(
                    "flex size-7 items-center justify-center rounded-full border border-ink/15 text-navy-deep",
                    color === c && "ring-2 ring-(--reader-strong) ring-offset-2 ring-offset-(--reader-bg)",
                  )}
                >
                  {color === c && <X aria-hidden="true" className="size-4" />}
                </span>
              </button>
            ))}
          </div>
        )}
        <button
          type="button"
          onClick={onClose}
          aria-label={t("menu.close")}
          className="flex size-10 shrink-0 items-center justify-center rounded-full text-(--reader-muted) hover:bg-(--reader-panel) hover:text-(--reader-strong) focus-visible:ring-3 focus-visible:ring-(--reader-accent)/50 focus-visible:outline-none"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      </div>

      {account === "guest" && (
        <p className="mt-1 text-sm leading-6 text-(--reader-muted)">
          {t.rich("menu.signIn", {
            link: (chunks) => (
              <Link
                href={`${authRoutes.login}?next=${encodeURIComponent(path)}`}
                className="font-semibold text-(--reader-accent) underline underline-offset-2"
              >
                {chunks}
              </Link>
            ),
          })}
        </p>
      )}

      <div className="-mx-2 mt-1 flex flex-wrap gap-x-0.5">
        {account === "member" && (
          <>
            <button type="button" aria-pressed={bookmarked} onClick={onBookmark} className={action}>
              <Bookmark aria-hidden="true" className={cn("size-4", bookmarked && "fill-current")} />
              {t(bookmarked ? "menu.bookmarked" : "menu.bookmark")}
            </button>
            <button type="button" onClick={onNote} className={action}>
              <NotebookPen aria-hidden="true" className="size-4" />
              {t("menu.note")}
            </button>
          </>
        )}
        <button type="button" onClick={onCopyReference} className={action}>
          <Link2 aria-hidden="true" className="size-4" />
          {t("menu.copyReference")}
        </button>
        {canCopy && (
          <button type="button" onClick={onCopyText} className={action}>
            <Copy aria-hidden="true" className="size-4" />
            {t("menu.copyText")}
          </button>
        )}
        {canShare && (
          <>
            <button type="button" onClick={onShare} className={action}>
              <Share2 aria-hidden="true" className="size-4" />
              {t("menu.share")}
            </button>
            {account === "member" && (
              <Link href={postHref} className={action}>
                <MessageSquarePlus aria-hidden="true" className="size-4" />
                {t("menu.post")}
              </Link>
            )}
          </>
        )}
      </div>
    </div>
  );
}
