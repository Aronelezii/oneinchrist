import { UserRoundX } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AccountPage, PanelSkeleton } from "@/components/account/account-ui";
import { ProfileView } from "@/components/account/profile-view";
import { ButtonLink } from "@/components/shared/button-link";
import type { AppLocale } from "@/i18n/routing";
import { getSessionUser } from "@/lib/auth/session";
import { buildPrivatePageMetadata } from "@/lib/metadata";
import { avatarUrl, isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { accountRoutes, authRoutes } from "@/lib/site";
import { countryName } from "@/lib/validation/countries";
import { usernameRules } from "@/lib/validation/profile";

export async function generateMetadata({ params }: PageProps<"/[locale]/u/[username]">): Promise<Metadata> {
  const { locale } = await params;
  // Indexing is decided per profile below, from the owner's privacy settings.
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "memberProfile", index: true });
}

/** Visibility is enforced by public.get_public_profile() in the database. */
async function loadProfile(username: string) {
  if (!isSupabaseConfigured() || !usernameRules.pattern.test(username)) return null;
  const supabase = await createClient();
  const { data } = await supabase.rpc("get_public_profile", { p_username: username });
  return data?.[0] ?? null;
}

async function MemberProfile({ params }: { params: PageProps<"/[locale]/u/[username]">["params"] }) {
  const { username: raw } = await params;
  const username = decodeURIComponent(raw).toLowerCase();
  const [profile, viewer, t, format, locale] = await Promise.all([
    loadProfile(username),
    getSessionUser(),
    getTranslations("Account"),
    getFormatter(),
    getLocale(),
  ]);

  if (!profile) {
    return (
      <>
        <meta name="robots" content="noindex, nofollow" />
        <div className="mx-auto max-w-lg rounded-2xl border border-line bg-white p-8 text-center shadow-soft sm:p-10">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-canvas text-slate">
            <UserRoundX aria-hidden="true" className="size-7" />
          </span>
          <h1 className="mt-5 text-2xl font-extrabold text-navy">{t("memberProfile.notFound.title")}</h1>
          <p className="mt-3 leading-7 text-slate">{t("memberProfile.notFound.body")}</p>
          {!viewer && <p className="mt-2 text-sm leading-6 text-slate">{t("memberProfile.notFound.signInHint")}</p>}
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            {!viewer && (
              <ButtonLink href={authRoutes.login} size="default">
                {t("memberProfile.notFound.login")}
              </ButtonLink>
            )}
            <ButtonLink href="/" variant="outline" size="default">
              {t("memberProfile.notFound.home")}
            </ButtonLink>
          </div>
        </div>
      </>
    );
  }

  const location = [profile.city, countryName(profile.country, locale)].filter(Boolean).join(", ") || null;
  return (
    <>
      {!profile.indexable && <meta name="robots" content="noindex, nofollow" />}
      <title>{`${profile.full_name} (@${profile.username}) · One in Christ`}</title>
      {profile.is_owner && (
        <p className="mb-5 rounded-xl bg-white px-4 py-3 text-sm text-slate shadow-soft">
          {profile.visibility === "private" ? t("memberProfile.ownerPrivate") : t("memberProfile.ownerNote")}
        </p>
      )}
      <ProfileView
        name={profile.full_name}
        username={profile.username}
        avatarUrl={avatarUrl(profile.avatar_path)}
        avatarAlt={t("avatar.alt", { name: profile.full_name })}
        bio={profile.bio}
        location={location}
        joined={t("memberProfile.joined", {
          date: format.dateTime(new Date(profile.joined_at), { year: "numeric", month: "long" }),
        })}
        actions={
          profile.is_owner ? (
            <ButtonLink href={accountRoutes.settingsProfile} variant="outline" size="default">
              {t("memberProfile.editLink")}
            </ButtonLink>
          ) : undefined
        }
      />
    </>
  );
}

export default function MemberProfilePage({ params }: PageProps<"/[locale]/u/[username]">) {
  return (
    <AccountPage>
      <div className="mx-auto max-w-4xl">
        <Suspense fallback={<PanelSkeleton rows={3} />}>
          <MemberProfile params={params} />
        </Suspense>
      </div>
    </AccountPage>
  );
}
