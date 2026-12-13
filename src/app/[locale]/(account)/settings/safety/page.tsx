import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Panel, PanelSkeleton } from "@/components/account/account-ui";
import { ModerationDecisions, SafetyList } from "@/components/social/safety-lists";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { requireAccount } from "@/lib/auth/session";
import { buildPrivatePageMetadata } from "@/lib/metadata";
import { getMyModerationActions, getSafetyLists } from "@/lib/social/queries";
import { getViewer } from "@/lib/social/viewer";
import { createClient } from "@/lib/supabase/server";
import { accountRoutes, socialRoutes } from "@/lib/site";
import { SettingsHeader } from "../settings-header";

export async function generateMetadata({ params }: PageProps<"/[locale]/settings/safety">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "settingsSafety" });
}

async function Safety() {
  await requireAccount(accountRoutes.settingsSafety);
  const [viewer, lists, decisions, t] = await Promise.all([
    getViewer(),
    getSafetyLists(),
    getMyModerationActions(),
    getTranslations("Social.safety"),
  ]);

  // Comment decisions link to the post the comment belongs to.
  const commentIds = decisions.filter((d) => d.target_type === "comment").map((d) => d.target_id);
  const commentPosts = new Map<string, string>();
  if (commentIds.length) {
    const supabase = await createClient();
    const { data } = await supabase.from("comments").select("id, post_id").in("id", commentIds);
    for (const row of data ?? []) commentPosts.set(row.id, row.post_id);
  }
  const restrictedUntil = viewer?.restrictedUntil ?? null;

  return (
    <div className="space-y-6">
      {restrictedUntil && (
        <Panel title={t("restrictedTitle")} className="border-destructive/30">
          <p className="leading-7 text-ink/85">{t("restrictedText", { date: new Date(restrictedUntil) })}</p>
        </Panel>
      )}
      <Panel title={t("blockedTitle")} description={t("blockedHint")}>
        <SafetyList kind="blocked" people={lists.blocked} />
      </Panel>
      <Panel title={t("mutedTitle")} description={t("mutedHint")}>
        <SafetyList kind="muted" people={lists.muted} />
      </Panel>
      <Panel
        title={t("decisionsTitle")}
        description={t.rich("decisionsHint", {
          link: (chunks) => (
            <Link href={socialRoutes.guidelines} className="font-medium text-blue underline underline-offset-2">
              {chunks}
            </Link>
          ),
        })}
      >
        <ModerationDecisions
          decisions={decisions.map((d) => ({
            ...d,
            post_id: d.target_type === "post" ? d.target_id : d.target_type === "comment" ? (commentPosts.get(d.target_id) ?? null) : null,
          }))}
        />
      </Panel>
    </div>
  );
}

export default async function SafetySettingsPage() {
  const t = await getTranslations("Account.settings.safety");
  return (
    <>
      <SettingsHeader title={t("title")} description={t("description")} />
      <Suspense fallback={<PanelSkeleton rows={4} />}>
        <Safety />
      </Suspense>
    </>
  );
}
