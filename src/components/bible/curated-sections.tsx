import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { getBook } from "@/lib/bible/books";
import { collections, featuredPassages, popularBooks, popularPassages } from "@/lib/bible/curated";
import { bookLabel, referenceLabel } from "@/lib/bible/labels";
import { bibleRoutes } from "@/lib/bible/paths";
import { getQuotation } from "@/lib/bible/quote";
import { passagePath } from "@/lib/bible/reference";
import { getDefaultTranslation } from "@/lib/bible/translations";
import { BibleLink } from "./bible-link";

const heading = "font-heading text-lg font-bold text-navy";
const card = "rounded-xl border border-line bg-white transition-colors hover:border-navy/30";

export function PopularBooks() {
  const t = useTranslations("Bible");
  const tBooks = useTranslations("BibleBooks");
  return (
    <section aria-labelledby="popular-books">
      <h2 id="popular-books" className={heading}>
        {t("popular.books")}
      </h2>
      <ul className="mt-3 grid grid-cols-2 gap-2.5 md:grid-cols-4">
        {popularBooks.map((id) => (
          <li key={id}>
            <BibleLink book={id} className={`${card} block h-full px-4 py-3.5`}>
              <span className="block font-heading font-semibold text-navy">{bookLabel(tBooks, id)}</span>
              <span className="mt-0.5 block text-sm text-slate">{t("books.chapters", { count: getBook(id).chapters })}</span>
            </BibleLink>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** A passage quoted in full, linked to its chapter. */
export function PassageQuote({ passage }: { passage: string }) {
  const t = useTranslations("Bible");
  const tBooks = useTranslations("BibleBooks");
  const quotation = getQuotation(passage);
  if (!quotation) return null;
  const { translation, book, chapter, verse, endVerse, text } = quotation;
  return (
    <figure>
      <blockquote lang={translation.languageCode} className="font-serif text-[1.08rem] leading-8 text-ink">
        <p>{text}</p>
      </blockquote>
      <figcaption className="mt-2">
        <Link
          href={passagePath(translation.id, book, chapter, verse)}
          className="inline-flex min-h-9 items-center gap-1.5 font-heading text-[0.95rem] font-bold text-navy hover:underline"
        >
          {t("popular.reference", {
            reference: referenceLabel(tBooks, book, chapter, verse, endVerse),
            abbreviation: translation.abbreviation,
          })}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </figcaption>
    </figure>
  );
}

export function FeaturedPassages() {
  const t = useTranslations("Bible.popular");
  return (
    <section aria-labelledby="featured-passages" className="rounded-2xl border border-line bg-white p-6 shadow-soft sm:p-8">
      <h2 id="featured-passages" className={heading}>
        {t("featured")}
      </h2>
      <ul className="mt-5 divide-y divide-line [&>li]:py-5 [&>li:first-child]:pt-0 [&>li:last-child]:pb-0">
        {featuredPassages.map((passage) => (
          <li key={passage}>
            <PassageQuote passage={passage} />
          </li>
        ))}
      </ul>
      <p className="mt-5 text-sm text-slate">{getDefaultTranslation().attribution}</p>
    </section>
  );
}

export function PopularPassages() {
  const t = useTranslations("Bible.popular");
  const tBooks = useTranslations("BibleBooks");
  const { id } = getDefaultTranslation();
  return (
    <section aria-labelledby="popular-passages">
      <h2 id="popular-passages" className={heading}>
        {t("passages")}
      </h2>
      <ul className="mt-3 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
        {popularPassages.map(({ key, book, chapter, verse }) => (
          <li key={key}>
            <Link href={passagePath(id, book, chapter, verse)} className={`${card} block h-full px-4 py-3.5`}>
              <span className="block font-heading font-semibold text-navy">{t(`items.${key}`)}</span>
              <span className="mt-0.5 block text-sm text-slate">{referenceLabel(tBooks, book, chapter, verse)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function FeaturedCollections() {
  const t = useTranslations("Bible.collections");
  return (
    <section aria-labelledby="scripture-collections">
      <h2 id="scripture-collections" className={heading}>
        {t("title")}
      </h2>
      <p className="mt-1 text-sm text-slate">{t("description")}</p>
      <ul className="mt-3 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
        {collections.map(({ key, passages }) => (
          <li key={key}>
            <Link href={`${bibleRoutes.collections}#${key}`} className={`${card} block h-full border-t-[3px] border-t-gold px-4 py-3.5`}>
              <span className="block font-heading font-semibold text-navy">{t(`items.${key}`)}</span>
              <span className="mt-0.5 block text-sm text-slate">{t("count", { count: passages.length })}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
