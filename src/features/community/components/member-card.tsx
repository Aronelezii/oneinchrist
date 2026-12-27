"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Member } from "../types/community";
import { memberHref } from "../utils/posts";
import { FollowButton } from "./follow-button";
import { MemberPicture } from "./member-picture";

/** A person in a list: who they are, what they care about, and a way to follow them. */
export function MemberCard({ member }: { member: Member }) {
  const t = useTranslations("CommunityApp.topics");
  return (
    <div className="flex h-full flex-col rounded-lg border bg-surface p-5">
      <div className="flex items-center gap-3">
        <MemberPicture member={member} />
        <div className="min-w-0">
          <h3 className="text-heading-4">
            <Link href={memberHref(member.id)} className="py-1.5 underline-offset-4 hover:underline">
              {member.name}
            </Link>
          </h3>
          <p className="truncate text-caption text-ink-muted">{`@${member.id}`}</p>
        </div>
      </div>
      <p className="mt-3 text-body-sm">{member.bio}</p>
      <p className="mt-2 mb-4 text-caption text-ink-muted">{member.interests.map((topic) => t(topic)).join(" · ")}</p>
      <FollowButton member={member} className="mt-auto self-start" />
    </div>
  );
}
