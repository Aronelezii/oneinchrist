"use client";

import { Flag, ImageIcon, Scale, ShieldCheck } from "lucide-react";
import Image from "next/image";
import { useFormatter, useTranslations } from "next-intl";
import { useId, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { moderateAction, reviewAppealAction } from "@/lib/social/actions";
import type { ModerationQueue } from "@/lib/social/queries";
import type { SocialErrorKey } from "@/lib/social/validation";
import type { ModerationActionType } from "@/lib/supabase/database.types";
import { memberProfilePath, postPath } from "@/lib/site";
import { cn } from "@/lib/utils";

type Report = ModerationQueue["reports"][number];

function actionsFor(report: Report, isAdmin: boolean): ModerationActionType[] {
  const list: ModerationActionType[] = [];
  if (report.status === "open") list.push("dismiss_report");
  if (report.target_type === "post") {
    if (report.target_status === "published") list.push("hide_post", "remove_post");
    else if (report.target_status) list.push("restore_post");
  } else if (report.target_type === "comment") {
    if (report.target_status === "published") list.push("hide_comment", "remove_comment");
    else if (report.target_status) list.push("restore_comment");
  }
  if (isAdmin && report.target_user_id) list.push("restrict_account", "lift_restriction");
  return list;
}

/**
 * Report queue, appeals and history for staff. Every button calls a Server
 * Action that runs public.moderate_content(), which re-checks the caller's
 * role in the database; this component only decides what to display.
 */
export function ModerationBoard({ queue, isAdmin }: { queue: ModerationQueue; isAdmin: boolean }) {
  const t = useTranslations("Social.moderation");
  return (
    <div className="space-y-8">
      <section aria-labelledby="mod-reports">
        <h2 id="mod-reports" className="mb-4 flex items-center gap-2 font-heading text-xl font-bold text-navy">
          <Flag aria-hidden="true" className="size-5 text-gold" />
          {t("reportsTitle")}
        </h2>
        {queue.reports.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line bg-white px-6 py-10 text-center text-slate">{t("noReports")}</p>
        ) : (
          <ul className="space-y-4">
            {queue.reports.map((report) => (
              <li key={report.id}>
                <ReportCard report={report} isAdmin={isAdmin} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="mod-appeals">
        <h2 id="mod-appeals" className="mb-4 flex items-center gap-2 font-heading text-xl font-bold text-navy">
          <Scale aria-hidden="true" className="size-5 text-gold" />
          {t("appealsTitle")}
        </h2>
        {queue.appeals.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line bg-white px-6 py-8 text-center text-slate">{t("noAppeals")}</p>
        ) : (
          <ul className="space-y-4">
            {queue.appeals.map((appeal) => (
              <li key={appeal.id}>
                <AppealCard appeal={appeal} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="mod-history">
        <h2 id="mod-history" className="mb-4 flex items-center gap-2 font-heading text-xl font-bold text-navy">
          <ShieldCheck aria-hidden="true" className="size-5 text-gold" />
          {t("historyTitle")}
        </h2>
        <History items={queue.history} />
      </section>
    </div>
  );
}

function ReportCard({ report, isAdmin }: { report: Report; isAdmin: boolean }) {
  const t = useTranslations("Social.moderation");
  const tReasons = useTranslations("Social.report.reasons");
  const tErrors = useTranslations("Social.errors");
  const format = useFormatter();
  const id = useId();
  const [reason, setReason] = useState("");
  const [days, setDays] = useState(7);
  const [error, setError] = useState<SocialErrorKey | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const actions = actionsFor(report, isAdmin);

  function run(action: ModerationActionType) {
    const restrict = action === "restrict_account" || action === "lift_restriction";
    if (action !== "dismiss_report" && !reason.trim()) {
      setError("reasonRequired");
      document.getElementById(`${id}-reason`)?.focus();
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await moderateAction({
        targetType: restrict ? "profile" : report.target_type,
        targetId: restrict ? report.target_user_id! : report.target_id,
        action,
        reason,
        reportId: action === "dismiss_report" ? report.id : restrict ? null : report.id,
        restrictDays: days,
      });
      if (result.ok) setDone(t(`done.${action}`));
      else setError(result.error);
    });
  }

  return (
    <article className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6" aria-labelledby={`${id}-title`}>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p id={`${id}-title`} className="font-heading font-bold text-navy">
            {t(`targets.${report.target_type}`)} · {tReasons(`${report.reason}.label`)}
          </p>
          <p className="mt-0.5 text-sm text-slate">
            {t("reportedAt", { date: format.dateTime(new Date(report.created_at), { dateStyle: "medium", timeStyle: "short" }) })}
            {" · "}
            {t("reporter", { name: report.reporter_username ?? t("deletedAccount") })}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {report.open_reports_on_target > 1 && (
            <span className="rounded-full bg-destructive/8 px-3 py-1 text-xs font-semibold text-destructive">
              {t("openReports", { count: report.open_reports_on_target })}
            </span>
          )}
          <span className="rounded-full bg-canvas px-3 py-1 text-xs font-semibold text-navy">{t(`reportStatus.${report.status}`)}</span>
          {report.target_status && report.target_status !== "published" && (
            <span className="rounded-full bg-gold-soft/70 px-3 py-1 text-xs font-semibold text-[#7a5f22]">
              {t(`contentStatus.${report.target_status}`)}
            </span>
          )}
        </div>
      </header>

      {report.details && (
        <p className="mt-3 rounded-xl bg-canvas px-4 py-3 text-sm leading-6 text-ink/85">
          <span className="font-semibold text-navy">{t("details")}</span> {report.details}
        </p>
      )}

      <div className="mt-4 rounded-xl border border-line p-4">
        <p className="text-sm text-slate">
          {t("reportedMember")}{" "}
          {report.target_username ? (
            <Link href={memberProfilePath(report.target_username)} className="font-semibold text-blue hover:underline">
              {report.target_name} (@{report.target_username})
            </Link>
          ) : (
            <span className="font-semibold">{report.target_name ?? t("deletedAccount")}</span>
          )}
        </p>
        {report.target_content ? (
          <p className="mt-2 leading-7 break-words whitespace-pre-line text-ink">{report.target_content}</p>
        ) : (
          <p className="mt-2 text-sm text-slate italic">{t("contentGone")}</p>
        )}
        {report.media.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {report.media.map((m) => (
              <li key={m.url}>
                <a href={m.url} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-lg border border-line">
                  <Image src={m.url} alt={m.alt ?? ""} width={120} height={90} unoptimized className="h-[90px] w-[120px] object-cover" />
                  <span className="sr-only">
                    <ImageIcon aria-hidden="true" /> {t("openImage")}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
        {report.target_post_id && report.target_status === "published" && (
          <Link href={postPath(report.target_post_id)} className="mt-3 inline-block text-sm font-semibold text-blue hover:underline">
            {t("viewInContext")}
          </Link>
        )}
      </div>

      {report.resolution_note && (
        <p className="mt-3 text-sm text-slate">{t("resolution", { note: report.resolution_note })}</p>
      )}

      {done ? (
        <p role="status" className="mt-4 font-semibold text-success">
          {done}
        </p>
      ) : (
        actions.length > 0 && (
          <div className="mt-4 space-y-3">
            <div>
              <label htmlFor={`${id}-reason`} className="font-heading text-sm font-bold text-navy">
                {t("reasonLabel")}
              </label>
              <textarea
                id={`${id}-reason`}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={2}
                maxLength={1000}
                aria-describedby={`${id}-reason-hint`}
                className="mt-1.5 w-full rounded-xl border border-input px-4 py-2.5 text-[0.95rem] leading-6 outline-none focus-visible:border-blue focus-visible:ring-3 focus-visible:ring-blue/20"
              />
              <p id={`${id}-reason-hint`} className="mt-1 text-xs text-slate">
                {t("reasonHint")}
              </p>
            </div>
            {isAdmin && report.target_user_id && (
              <div className="flex items-center gap-2">
                <label htmlFor={`${id}-days`} className="text-sm text-navy">
                  {t("restrictDays")}
                </label>
                <select
                  id={`${id}-days`}
                  value={days}
                  onChange={(e) => setDays(Number(e.target.value))}
                  className="h-9 rounded-lg border border-input bg-white px-2 text-sm"
                >
                  {[1, 3, 7, 30, 90, 365].map((d) => (
                    <option key={d} value={d}>
                      {t("days", { count: d })}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {error && (
              <p role="alert" className="text-sm font-medium text-destructive">
                {tErrors(error)}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {actions.map((action) => (
                <Button
                  key={action}
                  size="sm"
                  variant={action === "dismiss_report" || action.startsWith("restore") || action === "lift_restriction" ? "outline" : "default"}
                  className={cn(action.startsWith("remove") || action === "restrict_account" ? "bg-destructive hover:bg-[#912018]" : undefined)}
                  disabled={pending}
                  onClick={() => run(action)}
                >
                  {t(`buttons.${action}`)}
                </Button>
              ))}
            </div>
          </div>
        )
      )}
    </article>
  );
}

function AppealCard({ appeal }: { appeal: ModerationQueue["appeals"][number] }) {
  const t = useTranslations("Social.moderation");
  const tActions = useTranslations("Social.moderation.actions");
  const tErrors = useTranslations("Social.errors");
  const id = useId();
  const [note, setNote] = useState("");
  const [error, setError] = useState<SocialErrorKey | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function review(reverse: boolean) {
    startTransition(async () => {
      const result = await reviewAppealAction({ appealId: appeal.id, reverse, note });
      if (result.ok) setDone(reverse ? t("appealReversed") : t("appealUpheld"));
      else setError(result.error);
    });
  }

  return (
    <article className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
      <p className="font-heading font-bold text-navy">
        {t("appealFrom", { name: appeal.username ?? t("deletedAccount") })} · {tActions(appeal.action)}
      </p>
      <p className="mt-1 text-sm text-slate">{t("decidedBy", { name: appeal.moderator_username ?? t("deletedAccount") })}</p>
      {appeal.action_reason && <p className="mt-2 text-sm text-slate">{t("originalReason", { reason: appeal.action_reason })}</p>}
      <p className="mt-3 rounded-xl bg-canvas px-4 py-3 leading-7 whitespace-pre-line text-ink">{appeal.message}</p>
      {done ? (
        <p role="status" className="mt-4 font-semibold text-success">
          {done}
        </p>
      ) : (
        <div className="mt-4 space-y-3">
          <label htmlFor={`${id}-note`} className="font-heading text-sm font-bold text-navy">
            {t("noteLabel")}
          </label>
          <textarea
            id={`${id}-note`}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            maxLength={1000}
            className="w-full rounded-xl border border-input px-4 py-2.5 text-[0.95rem] leading-6 outline-none focus-visible:border-blue focus-visible:ring-3 focus-visible:ring-blue/20"
          />
          {error && (
            <p role="alert" className="text-sm font-medium text-destructive">
              {tErrors(error)}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button size="sm" disabled={pending} onClick={() => review(true)}>
              {t("reverse")}
            </Button>
            <Button size="sm" variant="outline" disabled={pending} onClick={() => review(false)}>
              {t("uphold")}
            </Button>
          </div>
        </div>
      )}
    </article>
  );
}

function History({ items }: { items: ModerationQueue["history"] }) {
  const t = useTranslations("Social.moderation");
  const tActions = useTranslations("Social.moderation.actions");
  const format = useFormatter();
  if (items.length === 0) return <p className="text-slate">{t("noHistory")}</p>;
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
      <table className="w-full min-w-[36rem] text-left text-sm">
        <caption className="sr-only">{t("historyTitle")}</caption>
        <thead className="bg-canvas text-xs tracking-wide text-slate uppercase">
          <tr>
            <th scope="col" className="px-4 py-3 font-semibold">{t("history.when")}</th>
            <th scope="col" className="px-4 py-3 font-semibold">{t("history.action")}</th>
            <th scope="col" className="px-4 py-3 font-semibold">{t("history.member")}</th>
            <th scope="col" className="px-4 py-3 font-semibold">{t("history.moderator")}</th>
            <th scope="col" className="px-4 py-3 font-semibold">{t("history.reason")}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {items.map((item) => (
            <tr key={item.id}>
              <td className="px-4 py-3 whitespace-nowrap text-slate">
                {format.dateTime(new Date(item.created_at), { dateStyle: "medium", timeStyle: "short" })}
              </td>
              <td className="px-4 py-3 font-semibold text-navy">{tActions(item.action)}</td>
              <td className="px-4 py-3">{item.target_username ? `@${item.target_username}` : "—"}</td>
              <td className="px-4 py-3">{item.moderator_username ? `@${item.moderator_username}` : "—"}</td>
              <td className="max-w-64 px-4 py-3 text-slate">{item.reason ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
