"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useCommunity, useCommunityActions, useOverlay } from "../hooks/use-community";
import { PostComposer } from "./post-composer";
import { ReportDialog } from "./report-dialog";
import { ShareDialog } from "./share-dialog";

/** The community's dialogs, once for the whole area instead of once per post. */
export function CommunityOverlays() {
  const t = useTranslations("Common");
  const overlay = useOverlay();
  const { posts } = useCommunity();
  const { close, returnFocus } = useCommunityActions();
  // Kept while the dialog fades out, so it doesn't empty before it is gone.
  const [last, setLast] = useState(overlay);
  if (overlay && overlay !== last) setLast(overlay);

  const post = last && "postId" in last ? posts.find(({ id }) => id === last.postId) : undefined;
  return (
    <>
      <PostComposer />
      <Dialog open={overlay?.type === "share" || overlay?.type === "report"} onOpenChange={(open) => !open && close()}>
        <DialogContent closeLabel={t("close")} finalFocus={returnFocus}>
          {post && (last?.type === "share" ? <ShareDialog post={post} /> : <ReportDialog post={post} />)}
        </DialogContent>
      </Dialog>
    </>
  );
}
