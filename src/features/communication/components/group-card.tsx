"use client";

import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/shared/button-link";
import { Button } from "@/components/ui/button";
import { MemberPicture } from "@/features/community/components/member-picture";
import { getMember } from "@/features/community/data";
import { useCommunicationActions } from "../hooks/use-communication";
import { useMessageText } from "../hooks/use-message-text";
import type { GroupConversation } from "../types/communication";
import { conversationHref } from "../utils/conversations";
import { GroupPicture } from "./conversation-picture";
import { ListTime } from "./message-time";

function Faces({ members }: { members: string[] }) {
  return (
    <span className="flex -space-x-2 rtl:space-x-reverse" aria-hidden="true">
      {members.slice(0, 4).map((id) => (
        <MemberPicture key={id} member={getMember(id) ?? null} size="sm" className="ring-2 ring-surface" />
      ))}
    </span>
  );
}

function GroupHeading({ group }: { group: GroupConversation }) {
  const t = useTranslations("Messaging.conversation");
  return (
    <div className="flex items-start gap-4">
      <GroupPicture image={group.image} size="lg" />
      <div className="min-w-0">
        <h3 className="text-heading-3">{group.name}</h3>
        <p className="mt-0.5 text-caption text-ink-muted">{t("members", { count: group.members.length })}</p>
      </div>
    </div>
  );
}

/** A joined group: what it is for, who is in it and what was said last. */
export function GroupCard({ group }: { group: GroupConversation }) {
  const t = useTranslations("Messaging");
  const { previewText } = useMessageText();
  const last = group.messages.at(-1);
  return (
    <article className="flex h-full flex-col rounded-lg border bg-surface p-5 sm:p-6">
      <GroupHeading group={group} />
      {group.description && <p className="mt-4 text-body-sm">{group.description}</p>}
      {last && (
        <p className="mt-4 rounded-md bg-surface-muted px-4 py-3 text-body-sm">
          <span className="block text-caption text-ink-muted">
            {`${t("groups.lastActivity")} · `}
            <ListTime at={last.sentAt} />
          </span>
          <span className="line-clamp-2">{previewText(last, "group")}</span>
        </p>
      )}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
        <Faces members={group.members} />
        <div className="flex items-center gap-3">
          {group.unread > 0 && <span className="text-caption font-semibold text-primary">{t("conversation.unread", { count: group.unread })}</span>}
          <ButtonLink variant="secondary" href={conversationHref(group)} aria-label={`${t("groups.open")}: ${group.name}`}>
            {t("groups.open")}
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}

export function InvitationCard({ group }: { group: GroupConversation }) {
  const t = useTranslations("Messaging");
  const { name } = useMessageText();
  const { acceptInvitation, declineInvitation } = useCommunicationActions();
  return (
    <article className="rounded-lg border border-sage bg-sage-soft p-5 sm:p-6">
      <p className="mb-4 text-body-sm font-medium text-forest">{t("groups.invitedBy", { name: name(group.invitedBy ?? group.owner) })}</p>
      <GroupHeading group={group} />
      <p className="mt-4">{group.description}</p>
      <p className="mt-2 text-body-sm text-ink-muted">{t("groups.invitationNote")}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button aria-label={`${t("groups.accept")}: ${group.name}`} onClick={() => acceptInvitation(group.id)}>
          {t("groups.accept")}
        </Button>
        <Button variant="outline" aria-label={`${t("groups.decline")}: ${group.name}`} onClick={() => declineInvitation(group.id)}>
          {t("groups.decline")}
        </Button>
      </div>
    </article>
  );
}
