"use client";

import { useLocale } from "next-intl";
import { getPathname } from "@/i18n/navigation";
import type { Post } from "../types/community";
import { postHref } from "../utils/posts";

/** The post's full address. Read it in an event or after opening a dialog, never while prerendering. */
export function useCopyLink(post: Pick<Post, "id" | "kind">) {
  const locale = useLocale();
  const getLink = () => window.location.origin + getPathname({ href: postHref(post), locale });
  return {
    getLink,
    async copy() {
      try {
        await navigator.clipboard.writeText(getLink());
        return true;
      } catch {
        return false;
      }
    },
  };
}
