"use client";

import { UsersRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/shared/button-link";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { routes } from "@/config/routes";
import { MemberCard } from "../components/member-card";
import { demoMembers } from "../data/demo-members";
import { currentMember, useCommunity } from "../hooks/use-community";
import { suggestMembers } from "../utils/suggest";

export function FollowingPage() {
  const t = useTranslations("CommunityApp");
  const { following } = useCommunity();
  const people = demoMembers.filter(({ id }) => following.includes(id));
  const suggested = suggestMembers(demoMembers, currentMember, following).slice(0, 4);
  return (
    <>
      <PageHeader title={t("followingPage.title")} description={t("followingPage.description")} />
      {people.length === 0 ? (
        <EmptyState
          className="mt-8"
          icon={UsersRound}
          title={t("followingPage.emptyTitle")}
          description={t("followingPage.emptyBody")}
          action={<ButtonLink href={routes.community.discover}>{t("feed.findPeople")}</ButtonLink>}
        />
      ) : (
        <section className="mt-8">
          <h2 className="mb-4 text-heading-3">
            {t("followingPage.count", { count: people.length })}
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {people.map((member) => (
              <li key={member.id}>
                <MemberCard member={member} />
              </li>
            ))}
          </ul>
        </section>
      )}
      {suggested.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-heading-3">{t("followingPage.suggested")}</h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {suggested.map((member) => (
              <li key={member.id}>
                <MemberCard member={member} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
