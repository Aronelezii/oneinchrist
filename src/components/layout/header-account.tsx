import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/shared/button-link";
import { getAccount } from "@/lib/auth/session";
import { avatarUrl } from "@/lib/supabase/env";
import { authRoutes, routes } from "@/lib/site";
import { AccountMenu, type HeaderAccount } from "./account-menu";
import { MobileNav } from "./mobile-nav";

/** Header actions for a known session state. `undefined` means still loading. */
export function HeaderActions({ account }: { account: HeaderAccount | null | undefined }) {
  const t = useTranslations("Navigation");
  return (
    <>
      {account === undefined && <span aria-hidden="true" className="hidden h-10 w-16 sm:block" />}
      {account === null && (
        <ButtonLink href={authRoutes.login} variant="ghost" size="sm" className="hidden sm:inline-flex">
          {t("login")}
        </ButtonLink>
      )}
      <ButtonLink href={routes.discoverJesus} size="sm" className={account ? "hidden lg:inline-flex" : "hidden sm:inline-flex"}>
        {t("cta")}
      </ButtonLink>
      {account && (
        <span className="hidden sm:block">
          <AccountMenu account={account} />
        </span>
      )}
      <MobileNav account={account} />
    </>
  );
}

/** Reads the session, so it renders behind a Suspense boundary. */
export async function HeaderAccountActions() {
  const account = await getAccount();
  return (
    <HeaderActions
      account={
        account
          ? {
              name: account.profile.full_name,
              username: account.profile.username,
              avatarUrl: avatarUrl(account.profile.avatar_path),
            }
          : null
      }
    />
  );
}
