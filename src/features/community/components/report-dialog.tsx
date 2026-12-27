"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";

const reasons = ["unkind", "private", "misleading", "harm", "spam", "other"] as const;
type Reason = (typeof reasons)[number];

export type ReportDialogProps = {
  title: string;
  /** What someone can do for themselves afterwards, such as hiding the post. */
  next?: { label: string; run: () => void };
  onClose: () => void;
};

/** DEMO ONLY. Shows the steps of a report and then says plainly that none was sent. */
export function ReportDialog({ title, next, onClose }: ReportDialogProps) {
  const t = useTranslations("CommunityApp.report");
  const [reason, setReason] = useState<Reason>();
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState(false);
  const finished = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (done) finished.current?.focus();
  }, [done]);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (reason) setDone(true);
    else setTried(true);
  }

  if (done) {
    return (
      <>
        <DialogTitle>{t("doneTitle")}</DialogTitle>
        <p ref={finished} tabIndex={-1} className="mt-2 text-ink-muted outline-none">
          {t("doneBody")}
        </p>
        {reason === "harm" && <p className="mt-4 rounded-md bg-danger-soft p-4 text-body-sm font-medium text-danger">{t("danger")}</p>}
        <DialogFooter>
          {next && (
            <Button variant="outline" onClick={next.run}>
              {next.label}
            </Button>
          )}
          <Button onClick={onClose}>{t("done")}</Button>
        </DialogFooter>
      </>
    );
  }

  return (
    <form onSubmit={submit} noValidate>
      <DialogTitle>{title}</DialogTitle>
      <DialogDescription>{t("description")}</DialogDescription>
      <fieldset className="mt-4">
        <legend className="sr-only">{t("description")}</legend>
        {reasons.map((option) => (
          <label key={option} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 hover:bg-surface-muted">
            <input type="radio" name="reason" checked={reason === option} onChange={() => setReason(option)} className="size-4 shrink-0 accent-primary" />
            {t(`reasons.${option}`)}
          </label>
        ))}
      </fieldset>
      {tried && !reason && (
        <p role="alert" className="mt-2 text-caption font-medium text-danger">
          {t("reasonRequired")}
        </p>
      )}
      {reason === "harm" && <p className="mt-3 rounded-md bg-danger-soft p-4 text-body-sm font-medium text-danger">{t("danger")}</p>}
      <Field label={t("details")} className="mt-4">
        <Textarea rows={3} />
      </Field>
      <DialogFooter>
        <Button type="submit">{t("submit")}</Button>
      </DialogFooter>
    </form>
  );
}
