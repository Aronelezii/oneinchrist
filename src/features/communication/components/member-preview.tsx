"use client";

import { MapPin } from "lucide-react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { DialogTitle } from "@/components/ui/dialog";
import { FollowButton } from "@/features/community/components/follow-button";
import { MemberPicture } from "@/features/community/components/member-picture";
import type { Member } from "@/features/community/types/community";
import { memberHref } from "@/features/community/utils/posts";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { useCommunication, useCommunicationActions } from "../hooks/use-communication";
import { useCountryName } from "../hooks/use-country-name";
import { sharedGroups, sharedInterests } from "../utils/conversations";
import { connectionStatus } from "../utils/reducer";
import { ConnectionActions } from "./connection-actions";

/** Interests and groups two people have in common. Nothing when there are none. */
export function SharedGround({ member, className }: { member: Member; className?: string }) {
  const t = useTranslations();
  const interests = sharedInterests(member);
  const groups = sharedGroups(useCommunication(), member.id);
  if (interests.length + groups.length === 0) return null;
  return (
    <div className={cn("grid gap-4", className)}>
      {interests.length > 0 && (
        <div>
          <h3 className="text-body-sm font-semibold">{t("Messaging.profile.interests")}</h3>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {interests.map((topic) => (
              <li key={topic}>
                <Badge tone="brand">{t(`CommunityApp.topics.${topic}`)}</Badge>
              </li>
            ))}
          </ul>
        </div>
      )}
      {groups.length > 0 && (
        <div>
          <h3 className="text-body-sm font-semibold">{t("Messaging.profile.groups")}</h3>
          <ul className="mt-1 text-body-sm text-ink-muted">
            {groups.map(({ id, name }) => (
              <li key={id}>{name}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/** A short look at someone without leaving the conversation. Shows only what their profile shows. */
export function MemberPreview({ member }: { member: Member }) {
  const t = useTranslations("Messaging");
  const status = connectionStatus(useCommunication(), member.id);
  const { close } = useCommunicationActions();
  const country = useCountryName(member);
  return (
    <>
      <div className="flex items-center gap-4 pe-10">
        <MemberPicture member={member} size="lg" />
        <div className="min-w-0">
          <DialogTitle className="pe-0">{member.name}</DialogTitle>
          <p className="truncate text-body-sm text-ink-muted">{`@${member.id}`}</p>
        </div>
      </div>
      <p className="mt-4">{member.bio}</p>
      <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-body-sm text-ink-muted">
        <span className="inline-flex items-center gap-1.5">
          <MapPin aria-hidden="true" className="size-4" />
          {country}
        </span>
        {status !== "incoming" && <span>{t(`connections.status.${status}`)}</span>}
      </p>
      <SharedGround member={member} className="mt-5" />
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <ConnectionActions member={member} withMessage withReport />
        <FollowButton member={member} />
      </div>
      <Link href={memberHref(member.id)} onClick={close} className="mt-3 inline-flex min-h-11 items-center self-start text-body-sm font-medium text-primary underline-offset-4 hover:underline">
        {t("profile.fullProfile")}
      </Link>
    </>
  );
}
