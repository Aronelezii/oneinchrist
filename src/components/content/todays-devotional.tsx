import { getTranslations } from "next-intl/server";
import { connection } from "next/server";
import { Suspense } from "react";
import { ButtonLink } from "@/components/shared/button-link";
import { dailyVerseTimeZone, dateIn } from "@/lib/bible/daily";
import { referenceLabel } from "@/lib/bible/labels";
import { getQuotation } from "@/lib/bible/quote";
import { contentPath } from "@/lib/content/paths";
import { getDevotionalFor } from "@/lib/content/repository";
import { scriptureCode } from "@/lib/content/scripture";
import { ContentMeta, SampleBadge } from "./content-meta";

const panel = "grid gap-8 rounded-2xl bg-navy-deep p-7 text-white sm:p-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14 lg:p-14";

async function TodaysDevotionalContent() {
  // "Today" is only known when the page is requested, never at build time.
  await connection();
  const [t, tBooks, item] = await Promise.all([
    getTranslations("Content"),
    getTranslations("BibleBooks"),
    getDevotionalFor(dateIn(dailyVerseTimeZone(), new Date())),
  ]);
  if (!item) return <p className="leading-7 text-slate">{t("devotionals.todayNone")}</p>;
  const { book, chapter, verse, endVerse } = item.scripture;
  const quotation = getQuotation(scriptureCode(item.scripture));
  return (
    <article className={panel}>
      <div className="flex flex-col items-start">
        {item.status === "demo" && <SampleBadge />}
        <h3 className="mt-4 font-serif text-3xl leading-tight font-semibold tracking-normal sm:text-4xl">{item.title}</h3>
        <p className="mt-3 text-lg leading-8 text-white/75">{item.subtitle}</p>
        <ContentMeta item={item} className="mt-5 text-white/65" />
        <ButtonLink href={contentPath(item)} variant="gold" size="default" arrow className="mt-7">
          {t("read.devotional")}
        </ButtonLink>
      </div>
      <figure className="border-t border-white/15 pt-7 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-14">
        {quotation && (
          <blockquote lang={quotation.translation.languageCode} className="font-serif text-lg leading-8 text-white/90 sm:text-xl sm:leading-9">
            <p>{quotation.text}</p>
          </blockquote>
        )}
        <figcaption className="mt-4">
          <span className="font-heading font-bold text-gold">{referenceLabel(tBooks, book, chapter, verse, endVerse)}</span>
          {quotation && <span className="block text-sm text-white/60">{quotation.translation.attribution}</span>}
        </figcaption>
      </figure>
    </article>
  );
}

/** One devotional for each day. Streams in, so the page around it stays static. */
export function TodaysDevotional() {
  return (
    <Suspense fallback={<div aria-hidden="true" className="min-h-96 animate-pulse rounded-2xl bg-navy-deep/90 motion-reduce:animate-none" />}>
      <TodaysDevotionalContent />
    </Suspense>
  );
}
