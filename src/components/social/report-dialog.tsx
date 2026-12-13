"use client";

import { CircleCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState, useTransition } from "react";
import { FormAlert } from "@/components/forms/form-alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Link } from "@/i18n/navigation";
import { reportAction } from "@/lib/social/actions";
import { reportReasons, socialLimits } from "@/lib/social/constants";
import type { SocialErrorKey } from "@/lib/social/validation";
import { socialRoutes } from "@/lib/site";

export type ReportTarget = { type: "post" | "comment" | "profile"; id: string };

/**
 * Report a post, comment or profile. The reported member never learns who
 * reported them; moderators review every report.
 */
export function ReportDialog({
  target,
  open,
  onOpenChange,
}: {
  target: ReportTarget;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations("Social.report");
  const tErrors = useTranslations("Social.errors");
  const id = useId();
  const [reason, setReason] = useState<string>("");
  const [details, setDetails] = useState("");
  const [error, setError] = useState<SocialErrorKey | null>(null);
  const [done, setDone] = useState(false);
  const [pending, startTransition] = useTransition();

  function reset(next: boolean) {
    onOpenChange(next);
    if (!next) {
      setReason("");
      setDetails("");
      setError(null);
      setDone(false);
    }
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!reason) {
      setError("reasonRequired");
      return;
    }
    startTransition(async () => {
      const result = await reportAction({ targetType: target.type, targetId: target.id, reason, details });
      if (result.ok) setDone(true);
      else setError(result.error);
    });
  }

  return (
    <Dialog open={open} onOpenChange={reset}>
      <DialogContent closeLabel={t("close")}>
        {done ? (
          <div role="status">
            <CircleCheck aria-hidden="true" className="size-9 text-success" />
            <DialogTitle className="mt-4">{t("doneTitle")}</DialogTitle>
            <DialogDescription>{t("doneText")}</DialogDescription>
            <DialogClose render={<Button className="mt-6 w-full sm:w-auto" />}>{t("close")}</DialogClose>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <DialogTitle>{t(`title.${target.type}`)}</DialogTitle>
            <DialogDescription>{t("description")}</DialogDescription>
            <fieldset className="mt-5">
              <legend className="font-heading text-sm font-bold text-navy">{t("reasonLabel")}</legend>
              <div className="mt-3 grid gap-2">
                {reportReasons.map((r) => (
                  <label
                    key={r}
                    className="flex cursor-pointer items-start gap-3 rounded-xl border border-line px-4 py-3 transition-colors has-checked:border-navy has-checked:bg-canvas hover:bg-canvas"
                  >
                    <input
                      type="radio"
                      name={`${id}-reason`}
                      value={r}
                      checked={reason === r}
                      onChange={() => {
                        setReason(r);
                        setError(null);
                      }}
                      className="mt-1 size-4 accent-navy"
                    />
                    <span>
                      <span className="block font-heading text-sm font-semibold text-navy">{t(`reasons.${r}.label`)}</span>
                      <span className="block text-sm leading-6 text-slate">{t(`reasons.${r}.hint`)}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <label htmlFor={`${id}-details`} className="mt-5 block font-heading text-sm font-bold text-navy">
              {t("detailsLabel")} <span className="font-normal text-slate">{t("optional")}</span>
            </label>
            <textarea
              id={`${id}-details`}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              maxLength={socialLimits.reportDetailsMax}
              rows={3}
              className="mt-2 w-full rounded-xl border border-input bg-white px-4 py-3 text-[0.95rem] leading-6 outline-none focus-visible:border-blue focus-visible:ring-3 focus-visible:ring-blue/20"
            />
            <p className="mt-3 text-sm leading-6 text-slate">
              {t.rich("privacy", {
                link: (chunks) => (
                  <Link href={socialRoutes.guidelines} className="font-medium text-blue underline underline-offset-2">
                    {chunks}
                  </Link>
                ),
              })}
            </p>
            {error && (
              <FormAlert tone="error" className="mt-4">
                {tErrors(error)}
              </FormAlert>
            )}
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <DialogClose render={<Button variant="outline" />}>{t("cancel")}</DialogClose>
              <Button type="submit" disabled={pending}>
                {pending ? t("sending") : t("submit")}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
