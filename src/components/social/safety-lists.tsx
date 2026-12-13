"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { UserAvatar } from "@/components/account/user-avatar";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { appealAction, setBlockAction, setMuteAction } from "@/lib/social/actions";
import { appealableActions, socialLimits } from "@/lib/social/constants";
import type { SocialErrorKey } from "@/lib/social/validation";
import type { AppealStatus, ModerationActionType, ReportTarget } from "@/lib/supabase/database.types";
import { memberProfilePath, postPath } from "@/lib/site";

type Person = { id: string; username: string | null; name: string; avatarUrl: string | null; since: string };

/** Blocked or muted members, each with an undo button. */
export function SafetyList({ kind, people }: { kind: "blocked" | "muted"; people: Person[] }) {
  const t = useTranslations("Social.safety");
  const format = useFormatter();
  const [list, setList] = useState(people);
  const [status, setStatus] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function undo(person: Person) {
    startTransition(async () => {
      const result = kind === "blocked" ? await setBlockAction(person.id, false) : await setMuteAction(person.id, false);
      if (result.ok) {
        setList((l) => l.filter((p) => p.id !== person.id));
        setStatus(kind === "blocked" ? t("unblocked", { name: person.name }) : t("unmuted", { name: person.name }));
      }
    });
  }

  return (
    <>
      <p role="status" aria-live="polite" className={status ? "mb-3 text-sm text-slate" : "sr-only"}>
        {status}
      </p>
      {list.length === 0 ? (
        <p className="text-slate">{t(`${kind}Empty`)}</p>
      ) : (
        <ul className="divide-y divide-line">
          {list.map((person) => (
            <li key={person.id} className="flex items-center gap-3 py-3">
              <UserAvatar url={person.avatarUrl} name={person.name} size={40} />
              <div className="min-w-0 flex-1">
                {person.username ? (
                  <Link href={memberProfilePath(person.username)} className="block truncate font-heading font-bold text-navy hover:underline">
                    {person.name}
                  </Link>
                ) : (
                  <span className="block truncate font-heading font-bold text-navy">{person.name}</span>
                )}
                <span className="block text-sm text-slate">
                  {t("since", { date: format.dateTime(new Date(person.since), { dateStyle: "medium" }) })}
                </span>
              </div>
              <Button variant="outline" size="sm" disabled={pending} onClick={() => undo(person)}>
                {kind === "blocked" ? t("unblock") : t("unmute")}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

type Decision = {
  id: string;
  target_type: ReportTarget;
  target_id: string;
  action: ModerationActionType;
  reason: string | null;
  created_at: string;
  appeal_status: AppealStatus | null;
  post_id: string | null;
};

/** Moderation decisions about the member's own content, with appeals. */
export function ModerationDecisions({ decisions }: { decisions: Decision[] }) {
  const t = useTranslations("Social.appeals");
  const tActions = useTranslations("Social.moderation.actions");
  const format = useFormatter();
  if (decisions.length === 0) return <p className="text-slate">{t("none")}</p>;
  return (
    <ul className="space-y-4">
      {decisions.map((d) => (
        <li key={d.id} className="rounded-xl border border-line p-4 sm:p-5">
          <p className="font-heading font-bold text-navy">{tActions(d.action)}</p>
          <p className="mt-0.5 text-sm text-slate">
            {format.dateTime(new Date(d.created_at), { dateStyle: "medium" })}
            {d.post_id && (
              <>
                {" · "}
                <Link href={postPath(d.post_id)} className="font-medium text-blue underline underline-offset-2">
                  {t("viewContent")}
                </Link>
              </>
            )}
          </p>
          {d.reason && <p className="mt-2 leading-7 text-ink/85">{t("reason", { reason: d.reason })}</p>}
          {d.appeal_status ? (
            <p className="mt-3 inline-flex rounded-full bg-canvas px-3 py-1 text-sm font-semibold text-navy">{t(`status.${d.appeal_status}`)}</p>
          ) : appealableActions.includes(d.action) ? (
            <AppealForm actionId={d.id} />
          ) : null}
        </li>
      ))}
    </ul>
  );
}

function AppealForm({ actionId }: { actionId: string }) {
  const t = useTranslations("Social.appeals");
  const tErrors = useTranslations("Social.errors");
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<SocialErrorKey | null>(null);
  const [sent, setSent] = useState(false);
  const [pending, startTransition] = useTransition();

  if (sent) {
    return (
      <p role="status" className="mt-3 text-sm font-semibold text-success">
        {t("sent")}
      </p>
    );
  }
  if (!open) {
    return (
      <Button variant="outline" size="sm" className="mt-3" onClick={() => setOpen(true)}>
        {t("appeal")}
      </Button>
    );
  }
  return (
    <form
      className="mt-3"
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => {
          const result = await appealAction({ actionId, message });
          if (result.ok) setSent(true);
          else setError(result.error);
        });
      }}
    >
      <label htmlFor={`appeal-${actionId}`} className="font-heading text-sm font-bold text-navy">
        {t("label")}
      </label>
      <textarea
        id={`appeal-${actionId}`}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        maxLength={socialLimits.appealMax}
        rows={4}
        required
        className="mt-2 w-full rounded-xl border border-input px-4 py-3 text-[0.95rem] leading-6 outline-none focus-visible:border-blue focus-visible:ring-3 focus-visible:ring-blue/20"
      />
      <p className="mt-1 text-sm text-slate">{t("hint")}</p>
      {error && (
        <p role="alert" className="mt-2 text-sm font-medium text-destructive">
          {tErrors(error)}
        </p>
      )}
      <div className="mt-3 flex gap-2">
        <Button type="submit" size="sm" disabled={pending}>
          {t("submit")}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
          {t("cancel")}
        </Button>
      </div>
    </form>
  );
}
