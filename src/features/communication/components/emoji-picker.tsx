"use client";

import { Smile } from "lucide-react";
import { useTranslations } from "next-intl";
import { IconButton } from "@/components/ui/icon-button";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { emojiGroups, type EmojiGroup } from "../data/emojis";

/** Stays open, so more than one can be added. */
export function EmojiPicker({ onPick }: { onPick: (emoji: string) => void }) {
  const t = useTranslations("Messaging.composer");
  return (
    <Popover>
      <PopoverTrigger render={<IconButton label={t("emoji")} />}>
        <Smile aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent className="w-[22.5rem] p-3">
        <PopoverTitle className="sr-only">{t("emoji")}</PopoverTitle>
        {(Object.keys(emojiGroups) as EmojiGroup[]).map((group) => (
          <section key={group} aria-label={t(`emojiGroups.${group}`)}>
            <p aria-hidden="true" className="px-1.5 pt-1.5 text-caption text-ink-muted">
              {t(`emojiGroups.${group}`)}
            </p>
            <div className="flex flex-wrap">
              {emojiGroups[group].map((emoji) => (
                <button key={emoji} type="button" onClick={() => onPick(emoji)} className="grid size-11 cursor-pointer place-items-center rounded-md text-heading-3 hover:bg-surface-muted">
                  {emoji}
                </button>
              ))}
            </div>
          </section>
        ))}
      </PopoverContent>
    </Popover>
  );
}
