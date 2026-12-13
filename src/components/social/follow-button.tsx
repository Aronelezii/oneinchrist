"use client";

import { Check, UserPlus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/i18n/navigation";
import { setFollowAction } from "@/lib/social/actions";
import type { SocialErrorKey } from "@/lib/social/validation";
import { memberProfilePath } from "@/lib/site";
import { loginHref } from "./post-card";

/** Follow / unfollow. Updates at once and rolls back if the server refuses. */
export function FollowButton({
  userId,
  username,
  name,
  initialFollowing,
  signedIn,
  size = "sm",
}: {
  userId: string;
  username: string;
  name: string;
  initialFollowing: boolean;
  signedIn: boolean;
  size?: "sm" | "default";
}) {
  const t = useTranslations("Social.people");
  const tErrors = useTranslations("Social.errors");
  const router = useRouter();
  const [following, setFollowing] = useState(initialFollowing);
  const [error, setError] = useState<SocialErrorKey | null>(null);
  const [pending, startTransition] = useTransition();

  function toggle() {
    if (!signedIn) return router.push(loginHref(memberProfilePath(username)));
    const next = !following;
    setFollowing(next);
    setError(null);
    startTransition(async () => {
      const result = await setFollowAction(userId, next);
      if (!result.ok) {
        setFollowing(!next);
        setError(result.error);
      }
    });
  }

  return (
    <span className="inline-flex flex-col items-end">
      <Button
        type="button"
        size={size}
        variant={following ? "outline" : "default"}
        onClick={toggle}
        disabled={pending}
        aria-pressed={signedIn ? following : undefined}
        aria-label={following ? t("unfollowName", { name }) : t("followName", { name })}
      >
        {following ? <Check aria-hidden="true" /> : <UserPlus aria-hidden="true" />}
        {following ? t("following") : t("follow")}
      </Button>
      {error && (
        <span role="alert" className="mt-1 max-w-48 text-right text-xs text-destructive">
          {tErrors(error)}
        </span>
      )}
    </span>
  );
}
