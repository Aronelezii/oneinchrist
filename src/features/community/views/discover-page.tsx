"use client";

import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { FilterChips } from "../components/filter-chips";
import { MemberCard } from "../components/member-card";
import { PostList } from "../components/post-list";
import { SearchField } from "../components/search-field";
import { demoMembers } from "../data/demo-members";
import { currentMember, useCommunity } from "../hooks/use-community";
import { topics, type Post, type Topic } from "../types/community";
import { countReactions, isPrayer, trendingDiscussions } from "../utils/posts";
import { matches, memberMatches, postMatches } from "../utils/search";
import { suggestMembers } from "../utils/suggest";

const contentTypes = ["discussions", "testimonies", "encouragement", "bible"] as const;
type ContentType = (typeof contentTypes)[number];

function selectContent(posts: readonly Post[], type: ContentType): Post[] {
  const byReactions = (a: Post, b: Post) => countReactions(b) - countReactions(a);
  switch (type) {
    case "discussions":
      return trendingDiscussions(posts, posts.length);
    case "testimonies":
      return posts.filter((post) => post.kind === "testimony").sort((a, b) => Number(b.featured ?? false) - Number(a.featured ?? false));
    case "encouragement":
      return posts.filter((post) => post.kind === "encouragement").sort(byReactions);
    case "bible":
      return posts.filter((post) => !isPrayer(post) && post.topics.includes("bibleStudy")).sort(byReactions);
  }
}

export function DiscoverPage() {
  const topic = useSearchParams().get("topic");
  // A new topic in the address starts the page over with that topic chosen.
  return <Discover key={topic} initialTopic={topics.find((item) => item === topic) ?? "all"} />;
}

function Discover({ initialTopic }: { initialTopic: Topic | "all" }) {
  const t = useTranslations("CommunityApp");
  const { posts, following } = useCommunity();
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState(initialTopic);
  const [type, setType] = useState<ContentType>("discussions");

  const inTopic = (list: readonly Topic[]) => topic === "all" || list.includes(topic);
  const topicMatches = (list: readonly Topic[]) => query.trim() !== "" && list.some((item) => matches(query, [t(`topics.${item}`)]));
  // People already followed come last, so that following someone doesn't make their card vanish.
  const people = suggestMembers(demoMembers, currentMember, []).sort((a, b) => Number(following.includes(a.id)) - Number(following.includes(b.id)))
    .filter((member) => inTopic(member.interests) && (memberMatches(member, query) || topicMatches(member.interests)));
  const content = selectContent(posts, type).filter((post) => inTopic(post.topics) && (postMatches(post, query) || topicMatches(post.topics)));

  return (
    <>
      <PageHeader title={t("discover.title")} description={t("discover.description")} />
      <SearchField label={t("discover.searchLabel")} value={query} onChange={setQuery} className="mt-6" />
      <section className="mt-6">
        <h2 className="mb-2 text-heading-3">{t("discover.topicsTitle")}</h2>
        <FilterChips
          label={t("discover.topicsTitle")}
          value={topic}
          onChange={setTopic}
          options={[{ value: "all" as const, label: t("discover.allTopics") }, ...topics.map((value) => ({ value, label: t(`topics.${value}`) }))]}
        />
      </section>
      <section className="mt-10">
        <h2 className="mb-4 text-heading-3">{t("discover.peopleTitle")}</h2>
        {people.length === 0 ? (
          <p className="text-ink-muted">{t("discover.noPeople")}</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {people.slice(0, 6).map((member) => (
              <li key={member.id}>
                <MemberCard member={member} />
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="mt-12">
        <h2 className="mb-2 text-heading-3">{t("discover.contentTitle")}</h2>
        <FilterChips
          label={t("discover.contentLabel")}
          value={type}
          onChange={setType}
          className="mb-4"
          options={contentTypes.map((value) => ({ value, label: t(`discover.contentFilters.${value}`) }))}
        />
        <PostList key={`${type}-${topic}`} posts={content} empty={<EmptyState headingLevel="h3" title={t("feed.emptyTitle")} description={t("discover.noContent")} />} />
      </section>
    </>
  );
}
