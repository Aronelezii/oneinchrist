"use client";

import { UsersRound } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { EmptyState } from "@/components/shared/empty-state";
import { FollowButton } from "@/features/community/components/follow-button";
import { demoMembers } from "@/features/community/data/demo-members";
import type { Member } from "@/features/community/types/community";
import { ConnectionButton } from "../components/connection-actions";
import { CardGrid, ConnectionCard } from "../components/connection-card";
import { ConnectionsHeader } from "../components/connections-header";
import { useCommunication } from "../hooks/use-communication";
import { sharedGroups, sharedInterests, suggestConnections } from "../utils/conversations";

export function SuggestionsPage() {
  const t = useTranslations();
  const format = useFormatter();
  const state = useCommunication();
  const people = suggestConnections(state, demoMembers);

  /** Why this person is suggested. */
  function reason(member: Member) {
    const interests = sharedInterests(member).map((topic) => t(`CommunityApp.topics.${topic}`));
    const groups = sharedGroups(state, member.id).length;
    const parts = [
      interests.length > 0 && t("Messaging.connections.sharedInterests", { topics: format.list(interests) }),
      groups > 0 && t("Messaging.connections.sharedGroups", { count: groups }),
    ].filter(Boolean);
    return parts.length > 0 ? parts.join(" · ") : t("Messaging.connections.sharedNothing");
  }

  return (
    <>
      <ConnectionsHeader />
      <h2 className="text-heading-3">{t("Messaging.connections.suggested")}</h2>
      <p className="mt-1 mb-5 text-body-sm text-ink-muted">{t("Messaging.connections.suggestedBody")}</p>
      {people.length > 0 ? (
        <CardGrid>
          {people.map((member) => (
            <li key={member.id}>
              <ConnectionCard member={member} detail={reason(member)}>
                <ConnectionButton member={member} />
                <FollowButton member={member} />
              </ConnectionCard>
            </li>
          ))}
        </CardGrid>
      ) : (
        <EmptyState icon={UsersRound} title={t("Messaging.connections.suggestedEmptyTitle")} description={t("Messaging.connections.suggestedEmptyBody")} />
      )}
    </>
  );
}
