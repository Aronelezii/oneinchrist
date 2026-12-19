import {
  ArrowRight,
  BookOpen,
  Check,
  Circle,
  Lock,
  PencilLine,
  PenSquare,
  ShieldCheck,
  Sprout,
  UserRound,
  UsersRound,
} from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AccountPage, Panel, PanelSkeleton } from "@/components/account/account-ui";
import { ContinueReadingPanel } from "@/components/bible/continue-reading-panel";
import { DailyVerse } from "@/components/bible/daily-verse";
import { ContinuePlan } from "@/components/plans/reading-plan-dashboard";
import { UserAvatar } from "@/components/account/user-avatar";
import { FormAlert } from "@/components/forms/form-alert";
import { ButtonLink } from "@/components/shared/button-link";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { requireAccount, type Account } from "@/lib/auth/session";
import { buildPrivatePageMetadata } from "@/lib/metadata";
import { planRoutes } from "@/lib/plans/paths";
import { getPlans } from "@/lib/plans/repository";
import { summaryOf } from "@/lib/plans/types";
import { avatarUrl } from "@/lib/supabase/env";
import { accountRoutes, memberProfilePath, routes, socialRoutes } from "@/lib/site";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/dashboard">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "dashboard" });
}

function completionItems({ profile, settings }: Account) {
  return [
    { key: "photo", done: Boolean(profile.avatar_path) },
    { key: "username", done: Boolean(profile.username) },
    { key: "bio", done: Boolean(profile.bio) },
    { key: "country", done: Boolean(profile.country) },
    { key: "interests", done: settings.interests.length > 0 },
  ] as const;
}

async function Dashboard({ searchParams }: { searchParams: PageProps<"/[locale]/dashboard">["searchParams"] }) {
  const [account, query, t, format, plans] = await Promise.all([
    requireAccount(accountRoutes.dashboard),
    searchParams,
    getTranslations("Account"),
    getFormatter(),
    getPlans(),
  ]);
  const { profile, settings, roles, user } = account;
  const firstName = profile.full_name.split(/\s+/)[0] ?? profile.full_name;
  const items = completionItems(account);
  const percent = Math.round((items.filter((i) => i.done).length / items.length) * 100);
  const memberSince = format.dateTime(new Date(profile.created_at), { year: "numeric", month: "long", day: "numeric" });

  const quickLinks = [
    { href: socialRoutes.feed, label: t("dashboard.quick.community"), icon: UsersRound },
    { href: routes.bible, label: t("dashboard.quick.bible"), icon: BookOpen },
    { href: socialRoutes.create, label: t("dashboard.quick.newPost"), icon: PenSquare },
    profile.username
      ? { href: memberProfilePath(profile.username), label: t("dashboard.quick.viewProfile"), icon: UserRound }
      : { href: accountRoutes.profile, label: t("dashboard.quick.viewProfile"), icon: UserRound },
    { href: accountRoutes.settingsProfile, label: t("dashboard.quick.editProfile"), icon: PencilLine },
    { href: accountRoutes.settingsPrivacy, label: t("dashboard.quick.privacy"), icon: Lock },
    { href: accountRoutes.settingsSecurity, label: t("dashboard.quick.security"), icon: ShieldCheck },
  ];

  const upcoming = [
    { key: "grow", href: routes.grow, icon: Sprout },
  ] as const;

  return (
    <>
      <div className="mb-8 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-center">
        <UserAvatar url={avatarUrl(profile.avatar_path)} name={profile.full_name} size={72} />
        <div>
          <p className="text-eyebrow text-blue">{t("dashboard.eyebrow")}</p>
          <h1 className="mt-2 text-3xl font-extrabold text-navy sm:text-4xl">{t("dashboard.welcome", { name: firstName })}</h1>
          <p className="mt-2 max-w-2xl leading-7 text-slate">{t("dashboard.intro")}</p>
        </div>
      </div>

      {query.welcome === "1" && (
        <FormAlert tone="success" title={t("dashboard.justJoined.title")} className="mb-6">
          {t("dashboard.justJoined.body")}
        </FormAlert>
      )}

      {!profile.onboarding_completed_at && (
        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-gold/50 bg-gold-soft/45 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <h2 className="font-heading text-lg font-bold text-navy">{t("dashboard.onboarding.title")}</h2>
            <p className="mt-1 text-ink/80">{t("dashboard.onboarding.body")}</p>
          </div>
          <ButtonLink href={accountRoutes.onboarding} size="default" arrow className="shrink-0">
            {t("dashboard.onboarding.cta")}
          </ButtonLink>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title={t("dashboard.completion.title")} className="lg:col-span-2">
          <div className="flex items-center gap-4">
            <div
              role="progressbar"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={t("dashboard.completion.title")}
              className="h-2.5 flex-1 overflow-hidden rounded-full bg-canvas"
            >
              <div className="h-full rounded-full bg-gold transition-[width] duration-700" style={{ width: `${percent}%` }} />
            </div>
            <span className="font-heading text-sm font-bold text-navy tabular-nums">
              {t("dashboard.completion.percent", { percent })}
            </span>
          </div>
          <ul className="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {items.map((item) => (
              <li key={item.key} className={cn("flex items-center gap-2.5 text-[0.95rem]", item.done ? "text-slate" : "text-ink")}>
                {item.done ? (
                  <span className="flex size-5 items-center justify-center rounded-full bg-success text-white">
                    <Check aria-hidden="true" className="size-3" strokeWidth={3} />
                  </span>
                ) : (
                  <Circle aria-hidden="true" className="size-5 text-line" />
                )}
                <span className={cn(item.done && "line-through decoration-line")}>{t(`dashboard.completion.items.${item.key}`)}</span>
              </li>
            ))}
          </ul>
          {percent === 100 ? (
            <p className="mt-6 font-medium text-success">{t("dashboard.completion.done")}</p>
          ) : (
            <ButtonLink
              href={profile.onboarding_completed_at ? accountRoutes.settingsProfile : accountRoutes.onboarding}
              variant="outline"
              size="default"
              arrow
              className="mt-6"
            >
              {t("dashboard.completion.cta")}
            </ButtonLink>
          )}
        </Panel>

        <Panel title={t("dashboard.quick.title")}>
          <ul className="-mx-2 grid gap-1">
            {quickLinks.map(({ href, label, icon: Icon }) => (
              <li key={label}>
                <Link
                  href={href}
                  className="group flex items-center gap-3 rounded-xl px-2 py-2.5 font-heading text-[0.95rem] font-semibold text-navy transition-colors hover:bg-canvas"
                >
                  <span className="flex size-9 items-center justify-center rounded-lg bg-canvas text-navy group-hover:bg-white">
                    <Icon aria-hidden="true" className="size-4.5" />
                  </span>
                  {label}
                  <ArrowRight aria-hidden="true" className="ml-auto size-4 text-slate transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        </Panel>

        <div className="lg:col-span-2">
          <DailyVerse />
        </div>
        <ContinueReadingPanel userId={user.id} />

        <div className="lg:col-span-3">
          <ContinuePlan
            plans={plans.map(summaryOf)}
            fallback={
              <Panel title={t("dashboard.plans.title")}>
                <p className="leading-7 text-slate">{t("dashboard.plans.empty")}</p>
                <ButtonLink href={planRoutes.home} variant="outline" size="default" arrow className="mt-5">
                  {t("dashboard.plans.cta")}
                </ButtonLink>
              </Panel>
            }
          />
        </div>

        <Panel title={t("dashboard.account.title")} className="lg:col-span-3">
          <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="min-w-0">
              <dt className="text-sm font-semibold text-slate">{t("dashboard.account.email")}</dt>
              <dd className="mt-1 truncate font-medium text-ink">{user.email}</dd>
              <dd className="mt-1 flex items-center gap-1.5 text-xs text-slate">
                <Lock aria-hidden="true" className="size-3" />
                {t("dashboard.account.emailNote")}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-semibold text-slate">{t("dashboard.account.memberSince")}</dt>
              <dd className="mt-1 font-medium text-ink">{memberSince}</dd>
            </div>
            <div>
              <dt className="text-sm font-semibold text-slate">{t("dashboard.account.roles")}</dt>
              <dd className="mt-1.5 flex flex-wrap gap-1.5">
                {roles.map((role) => (
                  <span key={role} className="rounded-full bg-navy/6 px-2.5 py-0.5 text-sm font-semibold text-navy">
                    {t(`roles.${role}`)}
                  </span>
                ))}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-semibold text-slate">{t("dashboard.account.visibility")}</dt>
              <dd className="mt-1 font-medium text-ink">
                <Link href={accountRoutes.settingsPrivacy} className="underline decoration-line underline-offset-4 hover:decoration-navy">
                  {t(`visibility.${settings.profile_visibility}.label`)}
                </Link>
              </dd>
            </div>
          </dl>
        </Panel>
      </div>

      <section className="mt-12">
        <h2 className="text-2xl font-extrabold text-navy">{t("dashboard.upcoming.title")}</h2>
        <p className="mt-2 leading-7 text-slate">{t("dashboard.upcoming.description")}</p>
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {upcoming.map(({ key, href, icon: Icon }) => (
            <li key={key} className="flex flex-col rounded-2xl border border-dashed border-navy/20 bg-white/60 p-6">
              <div className="flex items-center justify-between gap-3">
                <span className="flex size-11 items-center justify-center rounded-xl bg-navy/6 text-navy">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <span className="rounded-full border border-line bg-white px-2.5 py-1 font-heading text-[0.7rem] font-bold tracking-wider text-slate uppercase">
                  {t("dashboard.upcoming.badge")}
                </span>
              </div>
              <h3 className="mt-5 text-lg font-bold text-navy">{t(`dashboard.upcoming.${key}.title`)}</h3>
              <p className="mt-1.5 flex-1 text-[0.95rem] leading-7 text-slate">{t(`dashboard.upcoming.${key}.description`)}</p>
              <Link href={href} className="mt-4 inline-flex items-center gap-1.5 font-heading text-sm font-semibold text-blue hover:underline">
                {t(`dashboard.upcoming.${key}.link`)}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

export default function DashboardPage({ searchParams }: PageProps<"/[locale]/dashboard">) {
  return (
    <AccountPage>
      <Suspense
        fallback={
          <div className="grid gap-6 lg:grid-cols-3">
            <PanelSkeleton className="lg:col-span-2" />
            <PanelSkeleton />
          </div>
        }
      >
        <Dashboard searchParams={searchParams} />
      </Suspense>
    </AccountPage>
  );
}
