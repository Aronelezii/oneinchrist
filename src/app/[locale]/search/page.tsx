import { SearchX } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Pagination, withQuery } from "@/components/bible/pagination";
import { ContentGrid } from "@/components/content/content-card";
import { AuthorImage, SampleNotice } from "@/components/content/content-extras";
import { ContentSearchForm } from "@/components/content/content-search-form";
import { Container } from "@/components/shared/container";
import { EmptyState } from "@/components/social/empty-state";
import { FeedSkeleton } from "@/components/social/feed-skeleton";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { bibleRoutes } from "@/lib/bible/paths";
import { parseSearch } from "@/lib/bible/search-text";
import { pageParam } from "@/lib/bible/validation";
import { authorPath, contentRoutes } from "@/lib/content/paths";
import { browseContent, getCategories, searchAuthors } from "@/lib/content/repository";
import type { ContentKind } from "@/lib/content/types";
import { buildContentMetadata } from "@/lib/metadata";

type Props = PageProps<"/[locale]/search">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as AppLocale, namespace: "Content.search" });
  return buildContentMetadata({
    locale: locale as AppLocale,
    href: contentRoutes.search,
    title: t("title"),
    description: t("description"),
    index: false,
  });
}

const chip =
  "inline-flex h-10 items-center rounded-full border border-line bg-white px-4 font-heading text-sm font-semibold whitespace-nowrap text-navy transition-colors hover:border-navy/30 aria-[current=true]:border-navy aria-[current=true]:bg-navy aria-[current=true]:text-white";

async function readFilters(searchParams: Props["searchParams"]) {
  const params = await searchParams;
  const kind: ContentKind | undefined = params.type === "devotional" || params.type === "article" ? params.type : undefined;
  const categories = kind ? (await getCategories(kind)).filter((c) => c.count > 0) : [];
  const category = categories.find((c) => c.slug === params.category)?.slug;
  return { q: parseSearch(params.q).text, kind, categories, category, page: pageParam(params.page) };
}

async function SearchBox({ searchParams }: Pick<Props, "searchParams">) {
  const { q, kind, category } = await readFilters(searchParams);
  return <ContentSearchForm defaultValue={q} kind={kind} category={category} className="max-w-2xl" />;
}

async function Results({ searchParams }: Pick<Props, "searchParams">) {
  const [t, { q, kind, categories, category, page }] = await Promise.all([getTranslations("Content"), readFilters(searchParams)]);
  const [result, authors] = await Promise.all([browseContent({ q, kind, category, page }), searchAuthors(q)]);
  const filter = (next: { type?: ContentKind; category?: string }) => withQuery(contentRoutes.search, { q, ...next });
  return (
    <>
      <nav aria-label={t("search.typeLabel")} className="flex flex-wrap gap-2">
        {([undefined, "devotional", "article"] as const).map((value) => (
          <Link key={value ?? "all"} href={filter({ type: value })} aria-current={value === kind ? "true" : undefined} className={chip}>
            {t(`search.types.${value ?? "all"}`)}
          </Link>
        ))}
      </nav>
      {kind && (
        <nav aria-label={t("categories.title")} className="mt-3 flex flex-wrap gap-2">
          {[undefined, ...categories].map((c) => (
            <Link key={c?.slug ?? "all"} href={filter({ type: kind, category: c?.slug })} aria-current={c?.slug === category ? "true" : undefined} className={chip}>
              {c?.name ?? t("categories.all")}
            </Link>
          ))}
        </nav>
      )}

      {authors.length > 0 && (
        <section aria-labelledby="found-authors" className="mt-9">
          <h2 id="found-authors" className="text-xl font-bold text-navy">
            {t("author.listTitle")}
          </h2>
          <ul className="mt-3 flex flex-wrap gap-3">
            {authors.map((author) => (
              <li key={author.slug}>
                <Link
                  href={authorPath(author.slug)}
                  className="flex items-center gap-3 rounded-full border border-line bg-white py-1.5 pr-5 pl-1.5 font-heading font-semibold text-navy transition-colors hover:border-navy/30"
                >
                  <AuthorImage author={author} size={40} />
                  {author.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <h2 role="status" className="mt-9 mb-5 text-xl font-bold text-navy">
        {q ? t("search.results", { total: result.total, query: q }) : t("search.everything", { total: result.total })}
      </h2>
      {result.total === 0 ? (
        <EmptyState icon={SearchX} title={t("search.noneTitle")}>
          {t.rich("search.noneText", {
            bible: (chunks) => (
              <Link href={withQuery(bibleRoutes.search, { q })} className="font-semibold text-blue underline underline-offset-4">
                {chunks}
              </Link>
            ),
          })}
        </EmptyState>
      ) : (
        <>
          <ContentGrid items={result.items} />
          <Pagination page={result.page} pages={result.pages} path={contentRoutes.search} query={{ q, type: kind, category }} />
          {result.items.some((i) => i.status === "demo") && <SampleNotice subject="list" className="mt-10" />}
        </>
      )}
    </>
  );
}

export default async function ContentSearchPage({ searchParams }: Props) {
  const t = await getTranslations("Content.search");
  return (
    <div className="min-h-[70vh] bg-canvas pb-20">
      <header className="border-b border-line bg-white">
        <Container className="py-12 sm:py-14">
          <h1 className="text-4xl font-extrabold text-navy">{t("title")}</h1>
          <p className="mt-3 mb-7 max-w-2xl text-lg leading-8 text-slate">{t("description")}</p>
          <Suspense fallback={<ContentSearchForm className="max-w-2xl" />}>
            <SearchBox searchParams={searchParams} />
          </Suspense>
        </Container>
      </header>
      <Container className="pt-8">
        <Suspense fallback={<FeedSkeleton count={2} />}>
          <Results searchParams={searchParams} />
        </Suspense>
      </Container>
    </div>
  );
}
