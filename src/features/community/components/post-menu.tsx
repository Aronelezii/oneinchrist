"use client";

import { Ellipsis, EyeOff, Flag, Link2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef } from "react";
import { Dropdown, DropdownContent, DropdownItem, DropdownTrigger } from "@/components/ui/dropdown";
import { IconButton } from "@/components/ui/icon-button";
import { useToast } from "@/components/ui/toast";
import { useCommunityActions } from "../hooks/use-community";
import { useCopyLink } from "../hooks/use-copy-link";
import type { Post } from "../types/community";
import { canShare } from "../utils/posts";

export function PostMenu({ post }: { post: Post }) {
  const t = useTranslations("CommunityApp");
  const trigger = useRef<HTMLButtonElement>(null);
  const { hide, open } = useCommunityActions();
  const { copy } = useCopyLink(post);
  const { add } = useToast();

  async function copyLink() {
    // Without clipboard access the dialog lets people copy the link by hand.
    if (await copy()) add({ title: t("share.copied") });
    else open({ type: "share", postId: post.id }, trigger.current);
  }

  return (
    <Dropdown>
      <DropdownTrigger render={<IconButton ref={trigger} label={t("post.more")} className="text-ink-muted" />}>
        <Ellipsis aria-hidden="true" />
      </DropdownTrigger>
      <DropdownContent align="end">
        {canShare(post) && (
          <DropdownItem onClick={copyLink}>
            <Link2 aria-hidden="true" />
            {t("post.copyLink")}
          </DropdownItem>
        )}
        <DropdownItem onClick={() => hide(post.id)}>
          <EyeOff aria-hidden="true" />
          {t("post.hide")}
        </DropdownItem>
        <DropdownItem tone="danger" onClick={() => open({ type: "report", postId: post.id }, trigger.current)}>
          <Flag aria-hidden="true" />
          {t("post.report")}
        </DropdownItem>
      </DropdownContent>
    </Dropdown>
  );
}
