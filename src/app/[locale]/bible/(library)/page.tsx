import { Bookmark, Highlighter, History, ListChecks, NotebookPen } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PanelSkeleton } from "@/components/account/account-ui";
import { BibleLink, TranslationSelect } from "@/components/bible/bible-link";
import { BibleSearchForm } from "@/components/bible/bible-search-form";
import { FeaturedCollections, FeaturedPassages, PopularBooks, PopularPassages } from "@/components/bible/curated-sections";
import { DailyVerse } from "@/components/bible/daily-verse";
import { ContinueOnDevice, FavoriteBooks, RecentOnDevice } from "@/components/bible/device-library";
import { ButtonLink } from "@/components/shared/button-link";
import { RelativeTime } from "@/components/social/relative-time";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { getSessionUser } from "@/lib/auth/session";
import { booksIn } from "@/lib/bible/books";
import { bookLabel, referenceLabel } from "@/lib/bible/labels";
import { bibleRoutes } from "@/lib/bible/paths";
import { getHistory, getPreferences, getReadingSummary, getSavedCounts } from "@/lib/bible/queries";
import { passagePath } from "@/lib/bible/reference";
import { getDefaultTranslation, getTranslation } from "@/lib/bible/translations";
import { buildPageMetadata } from "@/lib/metadata";
import { authRoutes, routes } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/bible">): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata({ locale: locale as AppLocale, page: "bible", href: routes.bible });
}

const panel = "rounded-2xl border border-line bg-white p-6 shadow-soft";

async function StartReading() {
  const t = await getTranslations("Bible.home");
  return (
    <section aria-labelledby="start-reading" className={panel}>
      <h2 id="start-reading" className="font-heading text-lg font-bold text-navy">
        {t("startTitle")}
      </h2>
      <p className="mt-1.5 leading-7 text-slate">{t("startText")}</p>
      <ButtonLink href={passagePath(getDefaultTranslation().id, "JHN", 1)} size="default" arrow className="mt-4">
        {t("startCta")}
      </ButtonLink>
    </section>
  );
}

/** Where the member left off, or a place to begin. */
async function ContinueReading() {
  const user = await getSessionUser();
  const history = user ? await getHistory(user.id, 1, 1) : null;
  const last = history?.items[0];
  if (!user) return <ContinueOnDevice fallback={<StartReading />} />;
  if (!last) return <StartReading />;
  const [t, tBooks] = await Promise.all([getTranslations("Bible.home"), getTranslations("BibleBooks")]);
  const reference = referenceLabel(tBooks, last.book, last.chapter);
  return (
    <section aria-labelledby="continue-reading" className={panel}>
      <h2 id="continue-reading" className="font-heading text-lg font-bold text-navy">
        {t("continue")}
      </h2>
      <p className="mt-1.5 leading-7 text-slate">
        {t("continueAt", { reference, translation: (getTranslation(last.translation) ?? getDefaultTranslation()).name })}
      </p>
      <ButtonLink href={passagePath(last.translation, last.book, last.chapter)} size="default" arrow className="mt-4">
        {reference}
      </ButtonLink>
    </section>
  );
}

async function PersonalStudy() {
  const [user, t, tReader, tBooks] = await Promise.all([
    getSessionUser(),
    getTranslations("Bible.home"),
    getTranslations("BibleReader.nav"),
    getTranslations("BibleBooks"),
  ]);
  if (!user) {
    return (
      <div className="space-y-6">
        <RecentOnDevice />
        <section aria-labelledby="bible-account" className={panel}>
          <h2 id="bible-account" className="font-heading text-lg font-bold text-navy">
            {t("guestTitle")}
          </h2>
          <p className="mt-1.5 max-w-2xl leading-7 text-slate">{t("guestText")}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <ButtonLink href={authRoutes.register} size="default">
              {t("guestRegister")}
            </ButtonLink>
            <ButtonLink href={`${authRoutes.login}?next=${bibleRoutes.home}`} size="default" variant="outline">
              {t("guestLogin")}
            </ButtonLink>
          </div>
        </section>
      </div>
    );
  }

  const [history, saved, reading] = await Promise.all([getHistory(user.id, 1, 5), getSavedCounts(), getReadingSummary()]);
  const sum = (key: "bookmarks" | "highlights" | "notes") => saved?.reduce((n, row) => n + row[key], 0);
  const links = [
    { key: "bookmarks", icon: Bookmark, count: sum("bookmarks") },
    { key: "highlights", icon: Highlighter, count: sum("highlights") },
    { key: "notes", icon: NotebookPen, count: sum("notes") },
    { key: "history", icon: History, count: history?.total },
    { key: "progress", icon: ListChecks, count: reading?.reduce((n, row) => n + row.read + row.completed, 0) },
  ] as const;

  return (
    <div className="space-y-6">
      {history && history.items.length > 0 && (
        <section aria-labelledby="recently-read" className={panel}>
          <h2 id="recently-read" className="font-heading text-lg font-bold text-navy">
            {t("recent")}
          </h2>
          <ul className="mt-3 divide-y divide-line">
            {history.items.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-4 py-2.5">
                <Link
                  href={passagePath(item.translation, item.book, item.chapter)}
                  className="font-heading font-semibold text-navy hover:underline"
                >
                  {referenceLabel(tBooks, item.book, item.chapter)}
                </Link>
                <RelativeTime value={item.lastOpenedAt} className="text-sm text-slate" />
              </li>
            ))}
          </ul>
        </section>
      )}
      <section aria-labelledby="your-study">
        <h2 id="your-study" className="font-heading text-lg font-bold text-navy">
          {t("yourStudy")}
        </h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {links.map(({ key, icon: Icon, count }) => (
            <li key={key}>
              <Link
                href={bibleRoutes[key]}
                className="flex h-full items-center gap-3.5 rounded-xl border border-line bg-white px-4 py-3.5 transition-colors hover:border-navy/30"
              >
                <Icon aria-hidden="true" className="size-5 shrink-0 text-blue" />
                <span>
                  <span className="block font-heading font-semibold text-navy">{tReader(key)}</span>
                  {count !== undefined && <span className="block text-sm text-slate">{t(`counts.${key}`, { count })}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

async function TranslationChoice() {
  const [user, preferences] = await Promise.all([getSessionUser(), getPreferences()]);
  return <TranslationSelect id="bible-translation" signedIn={user !== null} saved={preferences} />;
}

export default async function BibleHomePage() {
  const [t, tNav, tBooks] = await Promise.all([
    getTranslations("Bible.home"),
    getTranslations("BibleReader.nav"),
    getTranslations("BibleBooks"),
  ]);
  return (
    <div className="space-y-8">
      <header>
        <p className="text-eyebrow text-blue">{t("eyebrow")}</p>
        <h1 className="mt-2 text-3xl font-extrabold text-navy sm:text-4xl">{t("title")}</h1>
        <p className="mt-2 max-w-2xl leading-7 text-slate">{t("description")}</p>
      </header>
      <BibleSearchForm />

      <Suspense fallback={<PanelSkeleton rows={1} />}>
        <ContinueReading />
      </Suspense>
      <DailyVerse />
      <PopularBooks />

      <div className="grid gap-4 md:grid-cols-2">
        {(["old", "new"] as const).map((testament) => {
          const key = testament === "old" ? "oldTestament" : "newTestament";
          return (
            <section key={key} aria-labelledby={`browse-${key}`} className={panel}>
              <h2 id={`browse-${key}`} className="font-heading text-lg font-bold text-navy">
                <Link href={bibleRoutes[key]} className="hover:underline">
                  {tNav(key)}
                </Link>
              </h2>
              <p className="mt-1 text-sm text-slate">{t(key)}</p>
              <ul className="mt-4 flex flex-wrap gap-x-1 gap-y-0.5">
                {booksIn(testament).map((book) => (
                  <li key={book.id}>
                    <BibleLink
                      book={book.id}
                      className="inline-flex min-h-9 items-center rounded-full px-2.5 text-[0.95rem] text-ink hover:bg-canvas hover:text-navy hover:underline"
                    >
                      {bookLabel(tBooks, book.id)}
                    </BibleLink>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <FeaturedPassages />
      <PopularPassages />
      <FeaturedCollections />

      <FavoriteBooks />
      <Suspense fallback={<PanelSkeleton />}>
        <PersonalStudy />
      </Suspense>

      <section aria-labelledby="bible-translation-title" className={panel}>
        <h2 id="bible-translation-title" className="font-heading text-lg font-bold text-navy">
          {t("translation")}
        </h2>
        <p className="mt-1 mb-4 text-sm text-slate">{t("translationHint")}</p>
        <Suspense fallback={<div className="h-11 rounded-xl bg-canvas" />}>
          <TranslationChoice />
        </Suspense>
        <Link
          href={bibleRoutes.translations}
          className="mt-4 inline-block font-heading text-sm font-semibold text-blue underline underline-offset-4"
        >
          {t("aboutTranslations")}
        </Link>
      </section>
    </div>
  );
}
