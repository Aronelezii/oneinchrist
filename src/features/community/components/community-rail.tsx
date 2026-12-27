"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { ArrowLink } from "@/components/shared/arrow-link";
import { Verse } from "@/components/shared/verse";
import { routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";
import { demoMembers } from "../data/demo-members";
import { currentMember, useCommunity } from "../hooks/use-community";
import { countComments, isTestimony, memberHref, postHref, trendingDiscussions } from "../utils/posts";
import { suggestMembers } from "../utils/suggest";
import { FollowButton } from "./follow-button";
import { MemberPicture } from "./member-picture";

function RailSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t pt-5">
      <h2 className="text-body-sm font-semibold">{title}</h2>
      {children}
    </section>
  );
}

/** Quiet company for the feed on wide screens. Everything here is also in Discover. */
export function CommunityRail() {
  const t = useTranslations("CommunityApp");
  const { posts, following } = useCommunity();
  const people = suggestMembers(demoMembers, currentMember, following).slice(0, 3);
  const testimony = posts.find((post) => isTestimony(post) && post.featured);

  return (
    <aside aria-label={t("rail.label")} className="sticky top-[calc(var(--spacing-header)+2.5rem)] grid max-h-[calc(100dvh-var(--spacing-header)-3.5rem)] gap-7 overflow-y-auto overscroll-contain pe-1 [scrollbar-width:thin]">
      <section className="rounded-lg rounded-se-[3.5rem] bg-sage-soft p-6 text-forest">
        <h2 className="text-body-sm font-semibold">{t("rail.verse")}</h2>
        <Verse name="burdens" className="mt-3" textClassName="text-heading-3 font-normal" referenceClassName="mt-2 text-caption" />
      </section>

      <RailSection title={t("rail.people")}>
        {people.length === 0 && <p className="mt-2 text-body-sm text-ink-muted">{t("rail.peopleEmpty")}</p>}
        <ul className="mt-3 grid gap-3">
          {people.map((member) => (
            <li key={member.id} className="flex items-center gap-3">
              <MemberPicture member={member} size="sm" />
              <Link href={memberHref(member.id)} className="min-w-0 flex-1 truncate text-body-sm font-medium underline-offset-4 hover:underline">
                {member.name}
              </Link>
              <FollowButton member={member} size="sm" />
            </li>
          ))}
        </ul>
      </RailSection>

      <RailSection title={t("rail.trending")}>
        <ul className="mt-2 grid gap-1">
          {trendingDiscussions(posts, 3).map((post) => (
            <li key={post.id}>
              <Link href={postHref(post)} className="group block py-1.5">
                <span className="line-clamp-2 text-body-sm font-medium underline-offset-4 group-hover:underline">
                  {"title" in post ? post.title : post.body}
                </span>
                <span className="text-caption text-ink-muted">{t("post.comments", { count: countComments(post.comments) })}</span>
              </Link>
            </li>
          ))}
        </ul>
      </RailSection>

      {testimony && "title" in testimony && (
        <RailSection title={t("rail.testimony")}>
          <p className="mt-2 text-heading-4">{testimony.title}</p>
          <ArrowLink href={postHref(testimony)} className="text-body-sm text-primary">
            {t("post.readTestimony")}
          </ArrowLink>
        </RailSection>
      )}

      <RailSection title={t("rail.announcements")}>
        <p className="mt-2 text-body-sm text-ink-muted">{t("rail.announcement")}</p>
        <ArrowLink href={routes.public.community} className="text-body-sm text-primary">
          {t("rail.announcementLink")}
        </ArrowLink>
      </RailSection>
    </aside>
  );
}
