"use client";

import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { removeFollowerAction } from "@/lib/social/actions";

/** Lets members stop someone from following them, without blocking. */
export function RemoveFollowerButton({ userId, name }: { userId: string; name: string }) {
  const t = useTranslations("Social.profile");
  const [removed, setRemoved] = useState(false);
  const [pending, startTransition] = useTransition();
  if (removed) {
    return (
      <p role="status" className="text-sm text-slate">
        {t("followerRemoved", { name })}
      </p>
    );
  }
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const result = await removeFollowerAction(userId);
          if (result.ok) setRemoved(true);
        })
      }
      className="rounded-full px-3 py-1.5 font-heading text-xs font-semibold text-slate hover:bg-canvas hover:text-destructive"
    >
      {t("removeFollower", { name })}
    </button>
  );
}
