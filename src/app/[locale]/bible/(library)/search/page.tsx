import { ArrowRight, CloudOff, SearchX } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { BibleSearchForm } from "@/components/bible/bible-search-form";
import { Pagination, withQuery } from "@/components/bible/pagination";
import { EmptyState } from "@/components/social/empty-state";
import { FeedSkeleton } from "@/components/social/feed-skeleton";
import { SocialPageHeader } from "@/components/social/page-header";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import type { Testament } from "@/lib/bible/books";
import { referenceLabel } from "@/lib/bible/labels";
import { bibleRoutes } from "@/lib/bible/paths";
import { getPassageText } from "@/lib/bible/provider";
import { getPreferences } from "@/lib/bible/queries";
import { parseReference, passagePath, translationInReference } from "@/lib/bible/reference";
import { searchScripture } from "@/lib/bible/search";
import { parseSearch, segments } from "@/lib/bible/search-text";
import { getDefaultTranslation, getTranslation } from "@/lib/bible/translations";
import { pageParam } from "@/lib/bible/validation";
import { fromReference } from "@/lib/bible/versification";
import { buildPageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/bible/search">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({ locale: locale as AppLocale, page: "bibleSearch", href: bibleRoutes.search });
}

type Search = PageProps<"/[locale]/bible/search">["searchParams"];
const scopeParam = (value: unknown): Testament | null => (value === "old" || value === "new" ? value : null);

const chip =
  "inline-flex h-10 items-center rounded-full border border-line bg-white px-4 font-heading text-sm font-semibold whitespace-nowrap text-slate transition-colors hover:text-navy aria-[current=page]:border-navy aria-[current=page]:bg-navy aria-[current=page]:text-white";

async function Tips() {
  const t = await getTranslations("Bible.search");
  return (
    <section aria-labelledby="search-tips" className="rounded-2xl border border-line bg-white p-6 shadow-soft">
      <h2 id="search-tips" className="font-heading text-lg font-bold text-navy">
        {t("tipsTitle")}
      </h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 leading-7 text-slate marker:text-gold">
        {(["reference", "words", "phrase"] as const).map((key) => (
          <li key={key}>{t(`tips.${key}`)}</li>
        ))}
      </ul>
      <p className="mt-5 font-heading text-sm font-bold text-navy">{t("tryLabel")}</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {(t.raw("suggestions") as string[]).map((text) => (
          <li key={text}>
            <Link href={withQuery(bibleRoutes.search, { q: text })} className={chip}>
              {text}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

async function SearchFailed() {
  const t = await getTranslations("Bible.lists");
  return (
    <EmptyState icon={CloudOff} tone="error" title={t("failedTitle")}>
      {t("failedText")}
    </EmptyState>
  );
}

/** Reading the text can only fail if its files are missing or damaged. */
function attempt<T>(run: () => T): { value: T } | null {
  try {
    return { value: run() };
  } catch (error) {
    console.error("Bible search failed", error);
    return null;
  }
}

async function Results({ searchParams }: { searchParams: Search }) {
  const [params, t, tBooks, preferences] = await Promise.all([
    searchParams,
    getTranslations("Bible.search"),
    getTranslations("BibleBooks"),
    getPreferences(),
  ]);
  const { text, query } = parseSearch(params.q);
  if (!text) return <Tips />;
  const translation =
    translationInReference(text) ?? getTranslation(preferences?.translation) ?? getDefaultTranslation();
  const reference = parseReference(text);
  const scope = scopeParam(params.in);

  let passage = null;
  if (reference) {
    const { book } = reference;
    const at =
      reference.chapter && reference.verse
        ? fromReference(translation.versification, book, { chapter: reference.chapter, verse: reference.verse })
        : { chapter: reference.chapter, verse: null };
    const endVerse = reference.endVerse && at.verse ? at.verse + reference.endVerse - reference.verse! : null;
    const body =
      at.chapter && at.verse && translation.permissions.searchSnippets
        ? attempt(() => getPassageText(translation, book, at.chapter!, at.verse!, endVerse))?.value
        : null;
    passage = (
      <section aria-labelledby="search-passage" className="rounded-2xl border border-line border-t-[3px] border-t-gold bg-white p-6 shadow-soft">
        <p className="text-sm font-semibold text-slate">{t(at.chapter ? "passage" : "book")}</p>
        <h2 id="search-passage" className="mt-1 font-heading text-xl font-bold text-navy">
          <Link href={passagePath(translation.id, book, at.chapter, at.verse)} className="inline-flex items-center gap-2 hover:underline">
            {referenceLabel(tBooks, book, at.chapter, at.verse, endVerse)}
            <ArrowRight aria-hidden="true" className="size-4.5" />
          </Link>
        </h2>
        {body && <p className="mt-3 font-serif text-[1.08rem] leading-8">{body}</p>}
        {body && <p className="mt-2 text-sm text-slate">{translation.attribution}</p>}
      </section>
    );
    // "John 3:16" can only mean a passage; "Job" may also be a word.
    if (reference.chapter) return passage;
  }

  if (!query) return passage ?? <EmptyState icon={SearchX} title={t("tooShort")} />;

  const search = attempt(() => searchScripture(translation, query, { testament: scope }, pageParam(params.page)));
  if (!search) return <SearchFailed />;
  const result = search.value;
  const scopes = [null, "old", "new"] as const;
  return (
    <div className="space-y-5">
      {passage}
      <nav aria-label={t("scopeLabel")} className="flex gap-2 overflow-x-auto pb-1">
        {scopes.map((value) => (
          <Link
            key={value ?? "all"}
            href={withQuery(bibleRoutes.search, { q: text, in: value })}
            aria-current={scope === value ? "page" : undefined}
            className={chip}
          >
            {t(`scopes.${value ?? "all"}`)}
          </Link>
        ))}
      </nav>
      {result.total === 0 ? (
        <EmptyState icon={SearchX} title={t("noneTitle")}>
          {t("noneText", { translation: translation.name })}
        </EmptyState>
      ) : (
        <section aria-labelledby="search-results">
          <h2 id="search-results" role="status" className="font-heading text-lg font-bold text-navy">
            {t("results", { total: result.total, query: query.exact ? text : `“${text}”` })}
          </h2>
          <p className="mt-1 text-sm text-slate">{t("inTranslation", { translation: translation.name })}</p>
          <ol className="mt-4 divide-y divide-line rounded-2xl border border-line bg-white shadow-soft">
            {result.hits.map((hit) => (
              <li key={`${hit.book}.${hit.chapter}.${hit.verse}`} className="p-5 sm:px-6">
                <h3 className="font-heading font-bold text-navy">
                  <Link href={passagePath(translation.id, hit.book, hit.chapter, hit.verse)} className="hover:underline">
                    {referenceLabel(tBooks, hit.book, hit.chapter, hit.verse)}
                  </Link>
                </h3>
                {translation.permissions.searchSnippets && (
                  <p lang={translation.languageCode} className="mt-1.5 font-serif text-[1.05rem] leading-8">
                    {segments(hit.text, query).map((part, i) =>
                      part.hit ? (
                        <mark key={i} className="rounded-sm bg-gold-soft px-0.5 text-inherit">
                          {part.text}
                        </mark>
                      ) : (
                        <span key={i}>{part.text}</span>
                      ),
                    )}
                  </p>
                )}
              </li>
            ))}
          </ol>
          {!translation.permissions.searchSnippets && (
            <p className="mt-4 text-sm text-slate">{t("snippetsUnavailable")}</p>
          )}
          <Pagination page={result.page} pages={result.pages} path={bibleRoutes.search} query={{ q: text, in: scope }} />
          <p className="mt-6 text-sm text-slate">{translation.attribution}</p>
        </section>
      )}
    </div>
  );
}

async function SearchBox({ searchParams }: { searchParams: Search }) {
  const params = await searchParams;
  return <BibleSearchForm defaultValue={parseSearch(params.q).text} scope={scopeParam(params.in) ?? undefined} className="mb-6" />;
}

export default async function BibleSearchPage({ searchParams }: PageProps<"/[locale]/bible/search">) {
  const t = await getTranslations("Bible.search");
  return (
    <>
      <SocialPageHeader title={t("title")} description={t("description")} />
      <Suspense fallback={<BibleSearchForm className="mb-6" />}>
        <SearchBox searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<FeedSkeleton count={2} />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </>
  );
}
