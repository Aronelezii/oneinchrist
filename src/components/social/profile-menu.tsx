"use client";

import { Flag, MoreHorizontal, UserCheck, UserX, Volume2, VolumeX } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useRouter } from "@/i18n/navigation";
import { setBlockAction, setMuteAction } from "@/lib/social/actions";
import { memberProfilePath } from "@/lib/site";
import { ConfirmDialog } from "./confirm-dialog";
import { loginHref } from "./post-card";
import { ReportDialog } from "./report-dialog";

/** Report, mute or block a member from their profile. */
export function ProfileMenu({
  userId,
  username,
  name,
  muted,
  blocked,
  signedIn,
}: {
  userId: string;
  username: string;
  name: string;
  muted: boolean;
  blocked: boolean;
  signedIn: boolean;
}) {
  const t = useTranslations("Social.safety");
  const tErrors = useTranslations("Social.errors");
  const router = useRouter();
  const [reportOpen, setReportOpen] = useState(false);
  const [confirmBlock, setConfirmBlock] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const item = "gap-3 rounded-xl px-3 py-2.5 font-heading text-sm font-semibold text-navy focus:bg-canvas";

  function run(action: () => Promise<{ ok: boolean; error?: string }>, done: string) {
    startTransition(async () => {
      const result = await action();
      setConfirmBlock(false);
      if (result.ok) {
        setMessage(done);
        router.refresh();
      } else setMessage(tErrors((result.error ?? "generic") as "generic"));
    });
  }

  if (!signedIn) {
    return (
      <button
        type="button"
        onClick={() => router.push(loginHref(memberProfilePath(username)))}
        className="inline-flex h-9 items-center gap-2 rounded-full border border-line bg-white px-4 font-heading text-sm font-semibold text-navy hover:bg-canvas"
      >
        <Flag aria-hidden="true" className="size-4" />
        {t("report")}
      </button>
    );
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={t("menuLabel", { name })}
          className="flex size-9 items-center justify-center rounded-full border border-line bg-white text-navy transition-colors hover:bg-canvas focus-visible:ring-3 focus-visible:ring-blue/40 focus-visible:outline-none"
        >
          <MoreHorizontal aria-hidden="true" className="size-5" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60 rounded-2xl border border-line p-1.5 shadow-lift ring-0">
          <DropdownMenuItem className={item} onClick={() => setReportOpen(true)}>
            <Flag aria-hidden="true" className="size-4 text-slate" />
            {t("report")}
          </DropdownMenuItem>
          <DropdownMenuSeparator className="my-1 bg-line" />
          <DropdownMenuItem
            className={item}
            onClick={() => run(() => setMuteAction(userId, !muted), muted ? t("unmuted", { name }) : t("muted", { name }))}
          >
            {muted ? <Volume2 aria-hidden="true" className="size-4 text-slate" /> : <VolumeX aria-hidden="true" className="size-4 text-slate" />}
            {muted ? t("unmute") : t("mute")}
          </DropdownMenuItem>
          {blocked ? (
            <DropdownMenuItem className={item} onClick={() => run(() => setBlockAction(userId, false), t("unblocked", { name }))}>
              <UserCheck aria-hidden="true" className="size-4 text-slate" />
              {t("unblock")}
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem className={item} variant="destructive" onClick={() => setConfirmBlock(true)}>
              <UserX aria-hidden="true" className="size-4" />
              {t("block")}
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <p role="status" aria-live="polite" className="sr-only">
        {pending ? "" : message}
      </p>
      <ReportDialog target={{ type: "profile", id: userId }} open={reportOpen} onOpenChange={setReportOpen} />
      <ConfirmDialog
        open={confirmBlock}
        onOpenChange={setConfirmBlock}
        title={t("blockTitle", { name })}
        description={t("blockText")}
        confirmLabel={t("block")}
        onConfirm={() => run(() => setBlockAction(userId, true), t("blocked", { name }))}
        pending={pending}
      />
    </>
  );
}

/** Unblock from a profile page that is hidden because you blocked the member. */
export function UnblockButton({ userId, name }: { userId: string; name: string }) {
  const t = useTranslations("Social.safety");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const result = await setBlockAction(userId, false);
          if (result.ok) router.refresh();
        })
      }
      className="inline-flex h-10 items-center rounded-full bg-navy px-5 font-heading text-sm font-semibold text-white hover:bg-navy-deep disabled:opacity-60"
      aria-label={t("unblockName", { name })}
    >
      {t("unblock")}
    </button>
  );
}
