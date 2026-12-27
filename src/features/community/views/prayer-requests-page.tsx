"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Verse } from "@/components/shared/verse";
import { CreateButton } from "../components/create-button";
import { FilterChips } from "../components/filter-chips";
import { PostList } from "../components/post-list";
import { SearchField } from "../components/search-field";
import { SortSelect } from "../components/sort-select";
import { useCommunity } from "../hooks/use-community";
import { prayerCategories, type PrayerCategory } from "../types/community";
import { isPrayer, sortPrayers, type PrayerSort } from "../utils/posts";
import { postMatches } from "../utils/search";

export function PrayerRequestsPage() {
  const t = useTranslations("CommunityApp");
  const { posts, hidden } = useCommunity();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<PrayerCategory | "all">("all");
  const [sort, setSort] = useState<PrayerSort>("latest");
  const results = sortPrayers(
    posts.filter(isPrayer).filter((post) => !hidden.includes(post.id) && (category === "all" || post.category === category) && postMatches(post, query)),
    sort,
  );

  return (
    <>
      <PageHeader
        title={t("prayerPage.title")}
        description={t("prayerPage.description")}
        actions={<CreateButton kind="prayer">{t("createLabels.prayer")}</CreateButton>}
      />
      <Verse name="prayer" className="mt-6 text-forest" textClassName="text-heading-3 font-normal" referenceClassName="mt-1 text-caption" />
      <p className="mt-4 text-body-sm text-ink-muted">{t("prayerPage.care")}</p>

      <SearchField label={t("prayerPage.searchLabel")} value={query} onChange={setQuery} className="mt-8" />
      <FilterChips
        className="mt-3"
        label={t("prayerPage.categoryLabel")}
        value={category}
        onChange={setCategory}
        options={[
          { value: "all" as const, label: t("prayerPage.allCategories") },
          ...prayerCategories.map((value) => ({ value, label: t(`prayerCategories.${value}`) })),
        ]}
      />
      <div className="my-5 flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-body-sm text-ink-muted">
          {t("prayerPage.results", { count: results.length })}
        </p>
        <SortSelect
          label={t("prayerPage.sortLabel")}
          value={sort}
          onChange={setSort}
          options={(["latest", "fewest"] as const).map((value) => ({ value, label: t(`prayerPage.sorts.${value}`) }))}
        />
      </div>
      <PostList
        key={`${category}-${sort}`}
        posts={results}
        empty={<EmptyState title={t("prayerPage.emptyTitle")} description={t("prayerPage.emptyBody")} />}
      />
    </>
  );
}
