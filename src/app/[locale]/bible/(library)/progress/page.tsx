import { CircleAlert, ListChecks } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PanelSkeleton } from "@/components/account/account-ui";
import { withQuery } from "@/components/bible/pagination";
import { ButtonLink } from "@/components/shared/button-link";
import { EmptyState } from "@/components/social/empty-state";
import { SocialPageHeader } from "@/components/social/page-header";
import { RelativeTime } from "@/components/social/relative-time";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { requireUser } from "@/lib/auth/session";
import { books, getBook, type BookId } from "@/lib/bible/books";
import { bookLabel } from "@/lib/bible/labels";
import { bibleRoutes } from "@/lib/bible/paths";
import { bookParam, getBookChapterStates, getPreferences, getReadingSummary } from "@/lib/bible/queries";
import { passagePath } from "@/lib/bible/reference";
import { defaultTranslationId } from "@/lib/bible/translations";
import { buildPrivatePageMetadata } from "@/lib/metadata";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/bible/progress">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "bibleProgress" });
}

type Search = PageProps<"/[locale]/bible/progress">["searchParams"];

const totalChapters = books.reduce((sum, b) => sum + b.chapters, 0);
const stateClass = {
  none: "border-line bg-white text-slate",
  opened: "border-blue border-dashed bg-white text-navy",
  read: "border-blue/30 bg-[#dfe8f4] text-navy",
  completed: "border-navy bg-navy text-white",
} as const;

function Bar({ value, total, label }: { value: number; total: number; label: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={value}
      className="h-2 overflow-hidden rounded-full bg-line"
    >
      <div className="h-full rounded-full bg-gold" style={{ width: `${(value / total) * 100}%` }} />
    </div>
  );
}

/** Every chapter of one book and what the member has marked. */
async function ChapterStates({ userId, book }: { userId: string; book: BookId }) {
  const [states, preferences, t, tBooks] = await Promise.all([
    getBookChapterStates(userId, book),
    getPreferences(),
    getTranslations("Bible.progress"),
    getTranslations("BibleBooks"),
  ]);
  if (!states) return null;
  const label = { none: t("notOpened"), opened: t("opened"), read: t("read"), completed: t("completed") };
  return (
    <div className="mt-4 border-t border-line pt-4">
      <p className="sr-only">{t("viewChapters", { book: bookLabel(tBooks, book) })}</p>
      <ul className="flex flex-wrap gap-2">
        {Array.from({ length: getBook(book).chapters }, (_, i) => i + 1).map((chapter) => {
          const state = states.get(chapter) ?? "none";
          return (
            <li key={chapter}>
              <Link
                href={passagePath(preferences?.translation ?? defaultTranslationId, book, chapter)}
                className={cn("flex size-11 items-center justify-center rounded-lg border font-heading text-sm font-semibold hover:ring-2 hover:ring-gold", stateClass[state])}
              >
                {chapter}
                <span className="sr-only">: {label[state]}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-sm font-semibold text-navy">{t("legend")}</p>
      <ul className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-slate">
        {(["none", "opened", "read", "completed"] as const).map((state) => (
          <li key={state} className="flex items-center gap-2">
            <span aria-hidden="true" className={cn("size-4 rounded border", stateClass[state])} />
            {label[state]}
          </li>
        ))}
      </ul>
    </div>
  );
}

async function Progress({ searchParams }: { searchParams: Search }) {
  const user = await requireUser(bibleRoutes.progress);
  const [params, summary, t, tLists, tBooks] = await Promise.all([
    searchParams,
    getReadingSummary(),
    getTranslations("Bible.progress"),
    getTranslations("Bible.lists"),
    getTranslations("BibleBooks"),
  ]);
  if (!summary) {
    return (
      <EmptyState icon={CircleAlert} tone="error" title={tLists("failedTitle")}>
        {tLists("failedText")}
      </EmptyState>
    );
  }
  if (summary.length === 0) {
    return (
      <EmptyState
        icon={ListChecks}
        title={t("emptyTitle")}
        action={
          <ButtonLink href={bibleRoutes.home} size="default">
            {tLists("browse")}
          </ButtonLink>
        }
      >
        {t("emptyText")}
      </EmptyState>
    );
  }
  const selected = bookParam(params.book);
  const sum = (key: "opened" | "read" | "completed") => summary.reduce((n, row) => n + row[key], 0);
  const last = summary.map((row) => row.lastOpenedAt).filter((v) => v !== null).sort().at(-1);
  const marked = sum("read") + sum("completed");
  const stats = [
    { label: t("booksStarted"), value: summary.length },
    { label: t("opened"), value: sum("opened") },
    { label: t("read"), value: sum("read") },
    { label: t("completed"), value: sum("completed") },
  ];
  return (
    <div className="space-y-8">
      <section aria-label={t("title")} className="rounded-2xl border border-line bg-white p-6 shadow-soft">
        <dl className="grid grid-cols-2 gap-5 sm:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label}>
              <dt className="text-sm text-slate">{stat.label}</dt>
              <dd className="mt-0.5 font-heading text-2xl font-extrabold text-navy tabular-nums">{stat.value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6">
          <Bar value={marked} total={totalChapters} label={t("ofBible")} />
          <p className="mt-2 text-sm text-slate">{t("marked", { marked, total: totalChapters })}</p>
        </div>
        <p className="mt-4 text-sm text-slate">
          {t("lastRead")}: {last ? <RelativeTime value={last} /> : t("never")}
        </p>
      </section>
      <section aria-labelledby="by-book">
        <h2 id="by-book" className="font-heading text-lg font-bold text-navy">
          {t("byBook")}
        </h2>
        <ul className="mt-3 space-y-3">
          {summary.map((row) => {
            const total = getBook(row.book).chapters;
            const done = row.read + row.completed;
            const name = bookLabel(tBooks, row.book);
            const open = selected === row.book;
            return (
              <li key={row.book} className="rounded-2xl border border-line bg-white p-5">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-heading font-bold text-navy">{name}</h3>
                  <Link
                    href={withQuery(bibleRoutes.progress, { book: open ? null : row.book })}
                    scroll={false}
                    className="shrink-0 font-heading text-sm font-semibold text-blue underline underline-offset-4"
                  >
                    {open ? t("close") : t("viewChapters", { book: name })}
                  </Link>
                </div>
                <p className="mt-1 mb-3 text-sm text-slate">
                  {t("marked", { marked: done, total })}
                  {row.lastOpenedAt && (
                    <>
                      {" · "}
                      {t("lastRead")} <RelativeTime value={row.lastOpenedAt} />
                    </>
                  )}
                </p>
                <Bar value={done} total={total} label={name} />
                {open && <ChapterStates userId={user.id} book={row.book} />}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

export default async function ProgressPage({ searchParams }: PageProps<"/[locale]/bible/progress">) {
  const t = await getTranslations("Bible.progress");
  return (
    <>
      <SocialPageHeader title={t("title")} description={t("description")} />
      <Suspense fallback={<PanelSkeleton rows={4} />}>
        <Progress searchParams={searchParams} />
      </Suspense>
    </>
  );
}
