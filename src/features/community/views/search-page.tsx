"use client";

import { Hash, Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";
import { FilterChips } from "../components/filter-chips";
import { MemberCard } from "../components/member-card";
import { PostList } from "../components/post-list";
import { SearchField } from "../components/search-field";
import { demoMembers } from "../data/demo-members";
import { useCommunity } from "../hooks/use-community";
import { topics } from "../types/community";
import { byNewest, isPrayer, isTestimony } from "../utils/posts";
import { matches, memberMatches, postMatches } from "../utils/search";

const filters = ["all", "people", "posts", "testimonies", "prayer", "topics"] as const;
type Filter = (typeof filters)[number];

export function SearchPage() {
  const initial = useSearchParams().get("q") ?? "";
  return <SearchView key={initial} initialQuery={initial} />;
}

function SearchView({ initialQuery }: { initialQuery: string }) {
  const t = useTranslations("CommunityApp");
  const { posts, hidden } = useCommunity();
  const [value, setValue] = useState(initialQuery);
  const [filter, setFilter] = useState<Filter>("all");
  const query = value.trim();

  const found = query ? posts.filter((post) => !hidden.includes(post.id) && postMatches(post, query)).sort(byNewest) : [];
  const results = {
    people: query ? demoMembers.filter((member) => memberMatches(member, query)) : [],
    topics: query ? topics.filter((topic) => matches(query, [t(`topics.${topic}`)])) : [],
    testimonies: found.filter(isTestimony),
    prayer: found.filter(isPrayer),
    posts: found.filter((post) => !isTestimony(post) && !isPrayer(post)),
  };
  const shows = (part: Filter) => filter === "all" || filter === part;
  const list = found.filter((post) => shows(isTestimony(post) ? "testimonies" : isPrayer(post) ? "prayer" : "posts"));
  const count = list.length + (shows("people") ? results.people.length : 0) + (shows("topics") ? results.topics.length : 0);

  // Ways to finish what is being typed, or places to begin.
  const terms = [...topics.map((topic) => t(`topics.${topic}`)), ...demoMembers.map(({ name }) => name)];
  const suggestions = (query ? terms.filter((term) => matches(query, [term]) && term !== query) : terms).slice(0, 5);

  return (
    <>
      <PageHeader title={t("search.title")} />
      <SearchField label={t("search.label")} placeholder={t("search.placeholder")} value={value} onChange={setValue} autoFocus className="mt-6" />
      {suggestions.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-x-1 text-body-sm">
          <span id="search-suggestions" className="me-1 text-ink-muted">
            {t("search.suggestions")}
          </span>
          <ul aria-labelledby="search-suggestions" className="contents">
            {suggestions.map((term) => (
              <li key={term}>
                <Button variant="ghost" className="px-2.5 text-primary" onClick={() => setValue(term)}>
                  {term}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <FilterChips
        className="mt-3"
        label={t("search.filterLabel")}
        value={filter}
        onChange={setFilter}
        options={filters.map((option) => ({ value: option, label: t(`search.filters.${option}`) }))}
      />

      <p role="status" className="mt-6 text-body-sm text-ink-muted">
        {query && t("search.results", { count, query })}
      </p>

      {!query && <EmptyState icon={Search} title={t("search.startTitle")} description={t("search.startBody")} />}
      {query && count === 0 && (
        <EmptyState
          className="mt-4"
          icon={Search}
          title={t("search.noneTitle", { query })}
          description={t("search.noneBody")}
          action={
            filter !== "all" && (
              <Button variant="outline" onClick={() => setFilter("all")}>
                {t("search.showAll")}
              </Button>
            )
          }
        />
      )}

      {shows("topics") && results.topics.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-3 text-heading-3">{t("search.filters.topics")}</h2>
          <ul className="flex flex-wrap gap-2">
            {results.topics.map((topic) => (
              <li key={topic}>
                <Link
                  href={{ pathname: routes.community.discover, query: { topic } }}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-sage-soft px-4 text-body-sm font-medium text-forest hover:bg-sage"
                >
                  <Hash aria-hidden="true" className="size-4" />
                  {t(`topics.${topic}`)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {shows("people") && results.people.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-heading-3">{t("search.filters.people")}</h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {results.people.map((member) => (
              <li key={member.id}>
                <MemberCard member={member} />
              </li>
            ))}
          </ul>
        </section>
      )}
      {list.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-heading-3">{t(filter === "all" ? "search.filters.posts" : `search.filters.${filter}`)}</h2>
          <PostList key={filter} posts={list} empty={null} />
        </section>
      )}
    </>
  );
}
