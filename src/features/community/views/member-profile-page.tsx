"use client";

import { MapPin } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { Photo } from "@/components/shared/photo";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FollowButton } from "../components/follow-button";
import { MemberPicture } from "../components/member-picture";
import { PostList } from "../components/post-list";
import { currentMemberId } from "../data/demo-members";
import { useCommunity } from "../hooks/use-community";
import type { Member, Post } from "../types/community";
import { byNewest } from "../utils/posts";

const tabs = ["posts", "testimonies", "verses"] as const;

const bold = (chunks: ReactNode) => <strong className="font-semibold text-ink">{chunks}</strong>;

/** `actions` comes from the page, for what other features can do with this person. */
export function MemberProfilePage({ member, actions }: { member: Member; actions?: ReactNode }) {
  const t = useTranslations("CommunityApp");
  const locale = useLocale();
  const { posts, following } = useCommunity();
  const [shown, setShown] = useState<(typeof tabs)[number]>("posts");
  const me = member.id === currentMemberId;
  const country = new Intl.DisplayNames(locale, { type: "region" }).of(member.country);
  // Requests shared without a name have no author here, so they never show up on a profile.
  const shared = posts.filter(({ author }) => author === member.id).sort(byNewest);
  const lists: Record<(typeof tabs)[number], Post[]> = {
    posts: shared.filter(({ kind }) => kind !== "testimony" && kind !== "verse"),
    testimonies: shared.filter(({ kind }) => kind === "testimony"),
    verses: shared.filter(({ kind }) => kind === "verse"),
  };

  return (
    <>
      <header>
        <Photo id={member.cover} eager decorative sizes="(min-width: 48rem) 44rem, 100vw" className="-mx-5 aspect-3/1 sm:mx-0 sm:rounded-lg sm:rounded-ee-[5rem]" />
        <div className="flex items-end justify-between gap-4 sm:ps-6">
          <MemberPicture member={member} size="xl" className="relative -mt-12 ring-4 ring-canvas sm:-mt-14" />
          {!me && <FollowButton member={member} />}
        </div>
        <div className="sm:ps-6">
          <h1 className="mt-4 text-heading-1">{member.name}</h1>
          <p className="text-ink-muted">{`@${member.id}`}</p>
          {me && <p className="mt-2 text-body-sm font-medium text-primary">{t("profile.you")}</p>}
          <p className="mt-4 max-w-reading text-body-lg">{member.bio}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-body-sm text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <MapPin aria-hidden="true" className="size-4" />
              {country}
            </span>
            <span>{t.rich("profile.followers", { count: member.followers + (following.includes(member.id) ? 1 : 0), b: bold })}</span>
            <span>{t.rich("profile.following", { count: me ? following.length : member.following, b: bold })}</span>
          </div>
          {actions && !me && <div className="mt-5">{actions}</div>}
          <h2 className="sr-only">{t("profile.interests")}</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {member.interests.map((topic) => (
              <li key={topic}>
                <Badge tone="brand" className="px-2.5 py-1">
                  {t(`topics.${topic}`)}
                </Badge>
              </li>
            ))}
          </ul>
        </div>
      </header>

      <Tabs value={shown} onValueChange={(value) => setShown(value as (typeof tabs)[number])} className="mt-8">
        <TabsList aria-label={t("profile.tabsLabel", { name: member.name })}>
          {tabs.map((tab) => (
            <TabsTrigger key={tab} value={tab}>
              {t(`profile.tabs.${tab}`)}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent key={shown} value={shown}>
          <PostList posts={lists[shown]} empty={<EmptyState title={t("feed.emptyTitle")} description={t(`profile.empty.${shown}`, { name: member.name })} />} />
        </TabsContent>
      </Tabs>
    </>
  );
}
