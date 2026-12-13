import { useTranslations } from "next-intl";
import { SettingsNav } from "@/components/account/settings-nav";
import { Container } from "@/components/shared/container";

export default function SettingsLayout({ children }: LayoutProps<"/[locale]/settings">) {
  const t = useTranslations("Account.settings");
  return (
    <div className="min-h-[70vh] bg-canvas">
      <Container className="py-10 sm:py-14">
        <p className="text-eyebrow text-blue">{t("eyebrow")}</p>
        <div className="mt-6 grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
          <aside className="lg:sticky lg:top-26 lg:self-start">
            <SettingsNav />
          </aside>
          <div className="min-w-0">{children}</div>
        </div>
      </Container>
    </div>
  );
}
