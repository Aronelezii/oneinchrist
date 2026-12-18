import { getTranslations } from "next-intl/server";
import { Panel } from "@/components/account/account-ui";
import { ButtonLink } from "@/components/shared/button-link";
import { referenceLabel } from "@/lib/bible/labels";
import { bibleRoutes } from "@/lib/bible/paths";
import { getHistory } from "@/lib/bible/queries";
import { passagePath } from "@/lib/bible/reference";
import { getDefaultTranslation, getTranslation } from "@/lib/bible/translations";

/** Dashboard panel: the last chapter the member opened. */
export async function ContinueReadingPanel({ userId }: { userId: string }) {
  const [history, t, tBooks] = await Promise.all([
    getHistory(userId, 1, 1),
    getTranslations("Account.dashboard.bible"),
    getTranslations("BibleBooks"),
  ]);
  const last = history?.items[0];
  if (!last) {
    return (
      <Panel title={t("start")} description={t("startText")}>
        <ButtonLink href={bibleRoutes.home} size="default" arrow>
          {t("startCta")}
        </ButtonLink>
      </Panel>
    );
  }
  const translation = getTranslation(last.translation) ?? getDefaultTranslation();
  return (
    <Panel title={t("continue")} description={t("last", { translation: translation.name })}>
      <ButtonLink href={passagePath(last.translation, last.book, last.chapter)} size="default" arrow>
        {t("open", { reference: referenceLabel(tBooks, last.book, last.chapter) })}
      </ButtonLink>
    </Panel>
  );
}
