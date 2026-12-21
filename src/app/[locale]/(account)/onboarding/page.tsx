import type { Metadata } from "next";
import { Suspense } from "react";
import { OnboardingFlow } from "@/components/account/onboarding-flow";
import { AccountPage, PanelSkeleton } from "@/components/account/account-ui";
import type { AppLocale } from "@/i18n/routing";
import { requireAccount } from "@/lib/auth/session";
import { buildPrivatePageMetadata } from "@/lib/metadata";
import { avatarUrl } from "@/lib/supabase/env";
import { accountRoutes } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/onboarding">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "onboarding" });
}

async function Onboarding() {
  const { profile, settings } = await requireAccount(accountRoutes.onboarding);
  return (
    <OnboardingFlow
      initial={{
        firstName: profile.first_name,
        lastName: profile.last_name,
        fullName: profile.full_name,
        username: profile.username,
        bio: profile.bio,
        avatarUrl: avatarUrl(profile.avatar_path),
        interests: settings.interests,
      }}
    />
  );
}

export default function OnboardingPage() {
  return (
    <AccountPage>
      <Suspense fallback={<PanelSkeleton rows={4} className="mx-auto max-w-2xl" />}>
        <Onboarding />
      </Suspense>
    </AccountPage>
  );
}
