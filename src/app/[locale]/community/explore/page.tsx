import { Hash, SearchX, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { EmptyState } from "@/components/social/empty-state";
import { FeedSection } from "@/components/social/feed-section";
import { FeedSkeleton } from "@/components/social/feed-skeleton";
import { SocialPageHeader } from "@/components/social/page-header";
import { PersonRow } from "@/components/social/person-row";
import { SearchForm } from "@/components/social/search-form";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { buildPrivatePageMetadata } from "@/lib/metadata";
import { exploreTabs, postCategories, type ExploreTab } from "@/lib/social/constants";
import { categoryParam, popularHashtags, searchHashtags, searchPeople, suggestPeople } from "@/lib/social/queries";
import type { FeedRequest } from "@/lib/social/types";
import { normalizeSearch } from "@/lib/social/validation";
import { getViewer } from "@/lib/social/viewer";
import type { PostCategory } from "@/lib/supabase/database.types";
import { hashtagPath, socialRoutes } from "@/lib/site";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/community/explore">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "explore", index: true });
}

type SearchType = "all" | "posts" | "people" | "tags";
const searchTypes: SearchType[] = ["all", "posts", "people", "tags"];

/** Explore tabs map to transparent orderings: most liked this week, or newest. */
const tabRequest: Record<ExploreTab, FeedRequest> = {
  popular: { feed: "popular" },
  recent: { feed: "explore" },
  testimonies: { feed: "explore", category: "testimonies" },
  bible_verses: { feed: "explore", category: "bible_verses" },
  encouragement: { feed: "explore", category: "encouragement" },
  questions: { feed: "explore", category: "questions" },
};

const chip =
  "inline-flex h-9 items-center rounded-full border border-line bg-white px-4 font-heading text-sm font-semibold whitespace-nowrap text-slate transition-colors hover:text-navy aria-[current=page]:border-navy aria-[current=page]:bg-navy aria-[current=page]:text-white";

async function Explore({ searchParams }: { searchParams: PageProps<"/[locale]/community/explore">["searchParams"] }) {
  const [params, viewer, t, tCategory] = await Promise.all([
    searchParams,
    getViewer(),
    getTranslations("Social.explore"),
    getTranslations("Social.categories"),
  ]);
  const query = normalizeSearch(params.q);
  const type = searchTypes.includes(params.type as SearchType) ? (params.type as SearchType) : "all";

  if (query) return <SearchResults query={query} type={type} viewerId={viewer?.id ?? null} />;

  const category = categoryParam(params.category, postCategories);
  const tab = exploreTabs.includes(params.tab as ExploreTab) ? (params.tab as ExploreTab) : "popular";
  const request: FeedRequest = category ? { feed: "explore", category } : tabRequest[tab];
  const [people, tags] = await Promise.all([suggestPeople(6), popularHashtags(7, 10)]);

  return (
    <>
      <nav aria-label={t("tabsLabel")} className="-mx-4 mb-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        <ul className="flex gap-2">
          {exploreTabs.map((key) => (
            <li key={key}>
              <Link href={`${socialRoutes.explore}?tab=${key}`} aria-current={!category && tab === key ? "page" : undefined} className={chip}>
                {t(`tabs.${key}`)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <p className="mb-5 text-sm text-slate">
        {category ? t("categoryHint", { category: tCategory(category as PostCategory) }) : t(`tabHints.${tab}`)}
      </p>

      <details className="mb-5 rounded-2xl border border-line bg-white px-5 py-3 shadow-soft [&[open]>summary]:mb-3">
        <summary className="cursor-pointer font-heading text-sm font-semibold text-navy">{t("allCategories")}</summary>
        <ul className="flex flex-wrap gap-2">
          {postCategories.map((c) => (
            <li key={c}>
              <Link href={`${socialRoutes.explore}?category=${c}`} aria-current={category === c ? "page" : undefined} className={chip}>
                {tCategory(c)}
              </Link>
            </li>
          ))}
        </ul>
      </details>

      {(people.length > 0 || tags.length > 0) && (
        <div className="mb-6 grid gap-4 xl:hidden">
          {tags.length > 0 && (
            <section aria-labelledby="explore-tags" className="rounded-2xl border border-line bg-white p-5 shadow-soft">
              <h2 id="explore-tags" className="font-heading font-bold text-navy">
                {t("tagsTitle")}
              </h2>
              <p className="mt-1 text-xs text-slate">{t("tagsHint")}</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <li key={tag.name}>
                    <Link href={hashtagPath(tag.name)} className={cn(chip, "gap-1")}>
                      <Hash aria-hidden="true" className="size-3.5 text-gold" />
                      {tag.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {people.length > 0 && (
            <section aria-labelledby="explore-people" className="rounded-2xl border border-line bg-white p-5 shadow-soft">
              <h2 id="explore-people" className="font-heading font-bold text-navy">
                {t("peopleTitle")}
              </h2>
              <p className="mt-1 text-xs text-slate">{t("peopleHint")}</p>
              <ul className="mt-4 space-y-4">
                {people.slice(0, 3).map((person) => (
                  <li key={person.id}>
                    <PersonRow person={person} viewerId={viewer?.id ?? null} compact />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      <h2 className="sr-only">{t("postsHeading")}</h2>
      <FeedSection
        key={`${request.feed}-${request.category ?? ""}`}
        request={request}
        viewer={viewer}
        headingLevel={3}
        empty={
          <EmptyState icon={Sparkles} title={t("emptyTitle")}>
            {request.feed === "popular" ? t("emptyPopular") : t("emptyText")}
          </EmptyState>
        }
      />
    </>
  );
}

async function SearchResults({ query, type, viewerId }: { query: string; type: SearchType; viewerId: string | null }) {
  const t = await getTranslations("Social.explore");
  const viewer = await getViewer();
  const [people, tags] = await Promise.all([
    type === "all" || type === "people" ? searchPeople(query, type === "people" ? 30 : 5) : Promise.resolve([]),
    type === "all" || type === "tags" ? searchHashtags(query, type === "tags" ? 30 : 8) : Promise.resolve([]),
  ]);
  const showPosts = type === "all" || type === "posts";

  return (
    <>
      <nav aria-label={t("searchTypesLabel")} className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {searchTypes.map((key) => (
          <Link
            key={key}
            href={`${socialRoutes.explore}?q=${encodeURIComponent(query)}${key === "all" ? "" : `&type=${key}`}`}
            aria-current={type === key ? "page" : undefined}
            className={chip}
          >
            {t(`searchTypes.${key}`)}
          </Link>
        ))}
      </nav>
      <p role="status" className="mb-5 text-sm text-slate">
        {t("resultsFor", { query })}
      </p>

      {(type === "all" || type === "people") && (
        <section aria-labelledby="results-people" className="mb-6 rounded-2xl border border-line bg-white p-5 shadow-soft">
          <h2 id="results-people" className="font-heading font-bold text-navy">
            {t("peopleResults")}
          </h2>
          {people.length ? (
            <ul className="mt-4 space-y-4">
              {people.map((person) => (
                <li key={person.id}>
                  <PersonRow person={person} viewerId={viewerId} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-slate">{query.length < 2 ? t("tooShort") : t("noPeople")}</p>
          )}
        </section>
      )}

      {(type === "all" || type === "tags") && (
        <section aria-labelledby="results-tags" className="mb-6 rounded-2xl border border-line bg-white p-5 shadow-soft">
          <h2 id="results-tags" className="font-heading font-bold text-navy">
            {t("tagResults")}
          </h2>
          {tags.length ? (
            <ul className="mt-3 flex flex-wrap gap-2">
              {tags.map((tag) => (
                <li key={tag.name}>
                  <Link href={hashtagPath(tag.name)} className={cn(chip, "gap-1")}>
                    <Hash aria-hidden="true" className="size-3.5 text-gold" />
                    {tag.name}
                    <span className="ml-1 text-xs font-normal opacity-80">{t("tagPosts", { count: tag.postCount })}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-slate">{t("noTags")}</p>
          )}
        </section>
      )}

      {showPosts && (
        <section aria-labelledby="results-posts">
          <h2 id="results-posts" className="mb-4 font-heading font-bold text-navy">
            {t("postResults")}
          </h2>
          <FeedSection
            request={{ feed: "search", query }}
            viewer={viewer}
            headingLevel={3}
            empty={
              <EmptyState icon={SearchX} title={t("noPostsTitle")}>
                {t("noPostsText")}
              </EmptyState>
            }
          />
        </section>
      )}
    </>
  );
}

async function SearchBox({ searchParams }: { searchParams: PageProps<"/[locale]/community/explore">["searchParams"] }) {
  const params = await searchParams;
  const type = searchTypes.includes(params.type as SearchType) && params.type !== "all" ? String(params.type) : undefined;
  return <SearchForm defaultValue={normalizeSearch(params.q)} type={type} className="mb-5" />;
}

export default async function ExplorePage({ searchParams }: PageProps<"/[locale]/community/explore">) {
  const t = await getTranslations("Social.explore");
  return (
    <>
      <SocialPageHeader title={t("title")} description={t("description")} />
      <Suspense fallback={<SearchForm className="mb-5" />}>
        <SearchBox searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<FeedSkeleton />}>
        <Explore searchParams={searchParams} />
      </Suspense>
    </>
  );
}
