import { getTranslations } from "next-intl/server";
import { connection } from "next/server";
import { Suspense } from "react";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { dailyVerseTimeZone, dateIn, getDailyVerse } from "@/lib/bible/daily";
import { referenceLabel } from "@/lib/bible/labels";
import { bibleRoutes } from "@/lib/bible/paths";
import { getPreferences, isBookmarked } from "@/lib/bible/queries";
import { toReference } from "@/lib/bible/versification";
import { cn } from "@/lib/utils";
import { DailyVerseActions } from "./daily-verse-actions";

const cardClass = "rounded-2xl border border-line border-t-[3px] border-t-gold bg-white p-6 shadow-soft sm:p-8";

async function DailyVerseContent({ headingLevel }: { headingLevel: 2 | 3 }) {
  // "Today" is only known when the page is requested, never at build time.
  await connection();
  const [t, tBooks, user, preferences] = await Promise.all([
    getTranslations("Bible.daily"),
    getTranslations("BibleBooks"),
    getSessionUser(),
    getPreferences(),
  ]);
  const daily = getDailyVerse(dateIn(dailyVerseTimeZone(), new Date()), preferences?.translation);
  const Heading = `h${headingLevel}` as const;

  if (!daily) {
    return (
      <div className={cardClass}>
        <Heading className="text-eyebrow text-blue">{t("title")}</Heading>
        <p className="mt-4 leading-7 text-slate">{t("unavailable")}</p>
        <Link href={bibleRoutes.home} className="mt-3 inline-block font-heading text-sm font-semibold text-blue underline">
          {t("unavailableCta")}
        </Link>
      </div>
    );
  }

  const { translation, book, chapter, verse, endVerse, text } = daily;
  const at = toReference(translation.versification, book, { chapter, verse });
  const saved = user ? await isBookmarked(user.id, book, at.chapter, at.verse) : false;
  return (
    <section aria-labelledby="daily-verse" className={cardClass}>
      <Heading id="daily-verse" className="text-eyebrow text-blue">
        {t("title")}
      </Heading>
      <figure className="mt-4">
        <blockquote lang={translation.languageCode} className="font-serif text-xl leading-9 text-navy sm:text-[1.35rem]">
          <p>{text}</p>
        </blockquote>
        <figcaption className="mt-4">
          <span className="font-heading font-bold text-navy">{referenceLabel(tBooks, book, chapter, verse, endVerse)}</span>
          <span className="mt-0.5 block text-sm text-slate">{translation.attribution}</span>
        </figcaption>
      </figure>
      <DailyVerseActions
        translation={translation.id}
        abbreviation={translation.abbreviation}
        attribution={translation.attribution}
        book={book}
        chapter={chapter}
        verse={verse}
        endVerse={endVerse}
        text={text}
        signedIn={user !== null}
        initialSaved={saved}
      />
    </section>
  );
}

/** Today's verse. Streams in, so the page around it stays static. */
export function DailyVerse({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  return (
    <Suspense
      fallback={
        <div aria-hidden="true" className={cn(cardClass, "min-h-64")}>
          <div className="h-3.5 w-32 animate-pulse rounded-full bg-line motion-reduce:animate-none" />
          <div className="mt-6 space-y-3">
            <div className="h-4 w-full animate-pulse rounded-full bg-canvas motion-reduce:animate-none" />
            <div className="h-4 w-4/5 animate-pulse rounded-full bg-canvas motion-reduce:animate-none" />
          </div>
        </div>
      }
    >
      <DailyVerseContent headingLevel={headingLevel} />
    </Suspense>
  );
}
