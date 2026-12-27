"use client";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button, type ButtonProps } from "@/components/ui/button";
import { useCommunity, useCommunityActions } from "../hooks/use-community";
import type { Member } from "../types/community";

export function FollowButton({ member, size = "md", className }: { member: Member; size?: ButtonProps["size"]; className?: string }) {
  const t = useTranslations("CommunityApp.follow");
  const following = useCommunity().following.includes(member.id);
  const { toggleFollow } = useCommunityActions();
  return (
    <Button
      size={size}
      variant={following ? "outline" : "secondary"}
      aria-label={t(following ? "unfollowLabel" : "followLabel", { name: member.name })}
      onClick={() => toggleFollow(member.id)}
      className={className}
    >
      {following && <Check aria-hidden="true" />}
      {t(following ? "following" : "follow")}
    </Button>
  );
}
