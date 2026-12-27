"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { CreateButton } from "../components/create-button";
import { FilterChips } from "../components/filter-chips";
import { SearchField } from "../components/search-field";
import { SortSelect } from "../components/sort-select";
import { TestimonyCard } from "../components/testimony-card";
import { useCommunity } from "../hooks/use-community";
import { testimonyCategories, type TestimonyCategory } from "../types/community";
import { isTestimony, sortTestimonies, type TestimonySort } from "../utils/posts";
import { postMatches } from "../utils/search";

export function TestimoniesPage() {
  const t = useTranslations("CommunityApp");
  const { posts, hidden } = useCommunity();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<TestimonyCategory | "all">("all");
  const [sort, setSort] = useState<TestimonySort>("latest");

  const all = posts.filter(isTestimony).filter(({ id }) => !hidden.includes(id));
  const browsing = !query.trim() && category === "all";
  const [lead, ...others] = all.filter((post) => post.featured);
  const results = sortTestimonies(
    all.filter((post) => (category === "all" || post.category === category) && postMatches(post, query)),
    sort,
  );

  return (
    <>
      <PageHeader
        title={t("testimonies.title")}
        description={t("testimonies.description")}
        actions={<CreateButton kind="testimony">{t("createLabels.testimony")}</CreateButton>}
      />
      <SearchField label={t("testimonies.searchLabel")} value={query} onChange={setQuery} className="mt-6" />
      <FilterChips
        className="mt-3"
        label={t("testimonies.categoryLabel")}
        value={category}
        onChange={setCategory}
        options={[
          { value: "all" as const, label: t("testimonies.allCategories") },
          ...testimonyCategories.map((value) => ({ value, label: t(`testimonyCategories.${value}`) })),
        ]}
      />

      {browsing && lead && (
        <section className="mt-8">
          <h2 className="mb-4 text-heading-3">{t("testimonies.featured")}</h2>
          <TestimonyCard post={lead} variant="lead" />
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {others.map((post) => (
              <TestimonyCard key={post.id} post={post} variant="tile" />
            ))}
          </div>
        </section>
      )}

      <section className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
          <div>
            <h2 className="text-heading-3">{t("testimonies.all")}</h2>
            <p role="status" className="text-body-sm text-ink-muted">
              {t("testimonies.results", { count: results.length })}
            </p>
          </div>
          <SortSelect
            label={t("testimonies.sortLabel")}
            value={sort}
            onChange={setSort}
            options={(["latest", "discussed"] as const).map((value) => ({ value, label: t(`testimonies.sorts.${value}`) }))}
          />
        </div>
        {results.length === 0 ? (
          <EmptyState headingLevel="h3" title={t("testimonies.emptyTitle")} description={t("testimonies.emptyBody")} />
        ) : (
          results.map((post) => <TestimonyCard key={post.id} post={post} />)
        )}
      </section>
    </>
  );
}
