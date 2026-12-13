import { Eye, Globe2, Lock, PencilLine, UsersRound } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { Suspense } from "react";
import { AccountPage, Panel, PanelSkeleton } from "@/components/account/account-ui";
import { ProfileView } from "@/components/account/profile-view";
import { ButtonLink } from "@/components/shared/button-link";
import type { AppLocale } from "@/i18n/routing";
import { requireAccount } from "@/lib/auth/session";
import { buildPrivatePageMetadata } from "@/lib/metadata";
import { avatarUrl } from "@/lib/supabase/env";
import { accountRoutes, memberProfilePath } from "@/lib/site";
import { countryName } from "@/lib/validation/countries";

export async function generateMetadata({ params }: PageProps<"/[locale]/profile">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "profile" });
}

const visibilityIcons = { public: Globe2, members: UsersRound, private: Lock } as const;

async function MyProfile() {
  const [{ profile, settings }, t, format, locale] = await Promise.all([
    requireAccount(accountRoutes.profile),
    getTranslations("Account"),
    getFormatter(),
    getLocale(),
  ]);
  // With a username, "My profile" is the member profile page with posts.
  if (profile.username) redirect({ href: memberProfilePath(profile.username), locale });
  const VisibilityIcon = visibilityIcons[settings.profile_visibility];
  const location = [profile.city, countryName(profile.country, locale)].filter(Boolean).join(", ") || null;

  return (
    <div className="space-y-6">
      <ProfileView
        name={profile.full_name}
        username={profile.username}
        avatarUrl={avatarUrl(profile.avatar_path)}
        avatarAlt={t("avatar.alt", { name: profile.full_name })}
        bio={profile.bio}
        location={location}
        joined={t("common.memberSince", {
          date: format.dateTime(new Date(profile.created_at), { year: "numeric", month: "long" }),
        })}
        emptyBio={t("profilePage.noBio")}
        badges={
          <span className="inline-flex items-center gap-1.5 rounded-full bg-canvas px-3 py-1 text-sm font-semibold text-navy">
            <VisibilityIcon aria-hidden="true" className="size-3.5" />
            {t("profilePage.visibility", { label: t(`visibility.${settings.profile_visibility}.label`) })}
          </span>
        }
        actions={
          <>
            <ButtonLink href={accountRoutes.settingsProfile} size="default">
              <PencilLine aria-hidden="true" />
              {t("profilePage.edit")}
            </ButtonLink>
            {profile.username && (
              <ButtonLink href={memberProfilePath(profile.username)} variant="outline" size="default">
                <Eye aria-hidden="true" />
                {t("profilePage.publicLink")}
              </ButtonLink>
            )}
          </>
        }
      />
      {!profile.username && (
        <Panel description={t("profilePage.noUsername")}>
          <ButtonLink href={accountRoutes.settingsProfile} variant="outline" size="default" arrow>
            {t("profilePage.addDetails")}
          </ButtonLink>
        </Panel>
      )}
      <Panel title={t("profilePage.futureTitle")} description={t("profilePage.futureBody")} className="border-dashed bg-white/60 shadow-none" />
    </div>
  );
}

export default function ProfilePage() {
  return (
    <AccountPage>
      <Suspense fallback={<PanelSkeleton rows={4} />}>
        <MyProfile />
      </Suspense>
    </AccountPage>
  );
}
