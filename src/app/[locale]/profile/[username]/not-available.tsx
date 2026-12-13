import { UserRoundX } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/shared/button-link";
import { EmptyState } from "@/components/social/empty-state";
import { getSessionUser } from "@/lib/auth/session";
import { authRoutes, socialRoutes } from "@/lib/site";

/**
 * Shown for missing, private and blocked profiles alike, so the page never
 * reveals whether an account exists.
 */
export async function ProfileNotAvailable() {
  const [t, viewer] = await Promise.all([getTranslations("Account"), getSessionUser()]);
  return (
    <>
      <meta name="robots" content="noindex, nofollow" />
      <EmptyState
        icon={UserRoundX}
        title={t("memberProfile.notFound.title")}
        action={
          <>
            {!viewer && (
              <ButtonLink href={authRoutes.login} size="default">
                {t("memberProfile.notFound.login")}
              </ButtonLink>
            )}
            <ButtonLink href={socialRoutes.feed} size="default" variant="outline">
              {t("memberProfile.notFound.community")}
            </ButtonLink>
          </>
        }
      >
        <p>{t("memberProfile.notFound.body")}</p>
        {!viewer && <p className="mt-2 text-sm">{t("memberProfile.notFound.signInHint")}</p>}
      </EmptyState>
    </>
  );
}
