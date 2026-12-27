"use client";

import { Heart, Sun, ThumbsUp, type LucideIcon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useCommunityActions } from "../hooks/use-community";
import { reactions, type Reaction } from "../types/community";
import { actionStyles } from "./action-styles";

const icons: Record<Reaction, LucideIcon> = { like: ThumbsUp, encourage: Sun, love: Heart };

/** Three ways to answer a post. Each person has one at a time. */
export function ReactionBar({ postId, counts, mine }: { postId: string; counts: Record<Reaction, number>; mine?: Reaction }) {
  const t = useTranslations("CommunityApp.post");
  const format = useFormatter();
  const { react } = useCommunityActions();
  return (
    <div role="group" aria-label={t("reactionsLabel")} className="flex">
      {reactions.map((reaction) => {
        const Icon = icons[reaction];
        const count = counts[reaction] + (mine === reaction ? 1 : 0);
        const label = t(`reactions.${reaction}`);
        return (
          <button
            key={reaction}
            type="button"
            title={label}
            aria-pressed={mine === reaction}
            aria-label={t("reactionCount", { label, count })}
            onClick={() => react(postId, reaction)}
            className={actionStyles}
          >
            <Icon aria-hidden="true" className="group-aria-pressed:fill-current" />
            <span className="max-sm:hidden">{label}</span>
            <span className="tabular-nums">{format.number(count)}</span>
          </button>
        );
      })}
    </div>
  );
}
