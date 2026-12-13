import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { Suspense } from "react";
import { getPathname } from "@/i18n/navigation";
import { memberProfilePath } from "@/lib/site";

export const metadata: Metadata = { robots: { index: false, follow: true } };

/** Phase 3 profile address; profiles now live at /profile/<username>. */
async function Redirect({ params }: { params: PageProps<"/[locale]/u/[username]">["params"] }): Promise<null> {
  const [{ username }, locale] = await Promise.all([params, getLocale()]);
  let name = username;
  try {
    name = decodeURIComponent(username);
  } catch {
    // Keep the raw value; the profile page validates it.
  }
  permanentRedirect(getPathname({ href: memberProfilePath(name.toLowerCase()), locale }));
  return null;
}

export default function LegacyMemberProfilePage({ params }: PageProps<"/[locale]/u/[username]">) {
  return (
    <Suspense fallback={null}>
      <Redirect params={params} />
    </Suspense>
  );
}
