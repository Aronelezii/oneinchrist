"use client";

import { Bookmark, BookOpen, Copy, MessageSquarePlus, Share2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { getPathname, Link, useRouter } from "@/i18n/navigation";
import { setBookmarkAction } from "@/lib/bible/actions";
import type { BookId } from "@/lib/bible/books";
import { referenceLabel } from "@/lib/bible/labels";
import { passagePath } from "@/lib/bible/reference";
import { authRoutes } from "@/lib/site";
import { cn } from "@/lib/utils";
import { createVersePostPath, shareText, shareVerse } from "./share";

export function DailyVerseActions({
  translation,
  abbreviation,
  attribution,
  book,
  chapter,
  verse,
  endVerse,
  text,
  signedIn,
  initialSaved,
}: {
  translation: string;
  abbreviation: string;
  attribution: string;
  book: BookId;
  chapter: number;
  verse: number;
  endVerse: number | null;
  text: string;
  signedIn: boolean;
  initialSaved: boolean;
}) {
  const t = useTranslations("BibleReader");
  const tBooks = useTranslations("BibleBooks");
  const locale = useLocale();
  const router = useRouter();
  const [saved, setSaved] = useState(initialSaved);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const href = passagePath(translation, book, chapter, verse);

  async function bookmark() {
    if (!signedIn) return router.push(`${authRoutes.login}?next=${encodeURIComponent(href)}`);
    const next = !saved;
    setSaved(next);
    setPending(true);
    try {
      const result = await setBookmarkAction({ translation, book, chapter, verse }, next);
      if (!result.ok) setSaved(!next);
      setMessage(
        result.ok ? t(next ? "messages.bookmarked" : "messages.bookmarkRemoved") : t(`errors.${result.error}`),
      );
    } catch {
      setSaved(!next);
      setMessage(t("errors.generic"));
    }
    setPending(false);
  }

  const quoted = { reference: referenceLabel(tBooks, book, chapter, verse, endVerse), text, abbreviation, attribution };

  async function copy() {
    try {
      await navigator.clipboard.writeText(shareText(quoted));
      setMessage(t("messages.copiedText"));
    } catch {
      setMessage(t("messages.copyFailed"));
    }
  }

  async function share() {
    const result = await shareVerse({
      ...quoted,
      url: `${window.location.origin}${getPathname({ href, locale })}`,
    });
    if (result !== "shared") setMessage(t(result === "copied" ? "messages.copiedLink" : "messages.copyFailed"));
  }

  return (
    <>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link href={href} className={buttonVariants()}>
          <BookOpen aria-hidden="true" />
          {t("daily.open")}
        </Link>
        <Button variant="outline" onClick={bookmark} disabled={pending} aria-pressed={signedIn ? saved : undefined}>
          <Bookmark aria-hidden="true" className={cn(saved && "fill-current")} />
          {t(saved ? "daily.bookmarked" : "daily.bookmark")}
        </Button>
        <Button variant="outline" onClick={copy}>
          <Copy aria-hidden="true" />
          {t("daily.copy")}
        </Button>
        <Button variant="outline" onClick={share}>
          <Share2 aria-hidden="true" />
          {t("daily.share")}
        </Button>
        {signedIn && (
          <Link
            href={createVersePostPath(translation, book, chapter, verse, endVerse)}
            className={buttonVariants({ variant: "outline" })}
          >
            <MessageSquarePlus aria-hidden="true" />
            {t("daily.post")}
          </Link>
        )}
      </div>
      <p role="status" aria-live="polite" className={cn("mt-3 text-sm text-slate", !message && "sr-only")}>
        {message}
      </p>
    </>
  );
}
