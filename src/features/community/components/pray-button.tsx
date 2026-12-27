"use client";

import { Check, HandHeart } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useCommunityActions } from "../hooks/use-community";

/** Can be pressed once. It stays focusable afterwards, so keyboard users keep their place. */
export function PrayButton({ postId, count, praying }: { postId: string; count: number; praying: boolean }) {
  const t = useTranslations("CommunityApp.prayer");
  const { pray } = useCommunityActions();
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <Button
        aria-disabled={praying || undefined}
        onClick={() => pray(postId)}
        className="aria-disabled:cursor-default aria-disabled:border-primary aria-disabled:bg-surface aria-disabled:text-primary aria-disabled:hover:bg-surface"
      >
        {praying ? <Check aria-hidden="true" /> : <HandHeart aria-hidden="true" />}
        {t(praying ? "praying" : "pray")}
      </Button>
      <p role="status" className="text-body-sm text-ink-muted">
        {t("count", { count: count + (praying ? 1 : 0) })}
      </p>
    </div>
  );
}
