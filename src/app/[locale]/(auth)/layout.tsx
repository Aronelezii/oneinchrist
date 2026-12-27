import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { Logo } from "@/components/brand/logo";
import { Verse } from "@/components/shared/verse";

export const metadata: Metadata = { robots: { index: false } };

export default function AuthLayout({ children }: LayoutProps<"/[locale]">) {
  const t = useTranslations("Auth");
  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr] lg:grid-cols-[minmax(24rem,2fr)_3fr] lg:grid-rows-1">
      <aside className="on-dark flex flex-col bg-forest px-5 py-4 text-on-dark sm:px-8 lg:p-10 xl:p-14">
        <Logo tone="on-dark" className="self-start" />
        <div className="my-auto hidden py-12 lg:block">
          <p className="text-heading-1">{t("panelTitle")}</p>
          <p className="mt-4 max-w-md text-body-lg text-on-dark-muted">{t("panelBody")}</p>
        </div>
        <Verse className="hidden border-t border-line-dark pt-8 lg:block" referenceClassName="text-on-dark-muted" />
      </aside>
      <main id="main-content" tabIndex={-1} className="flex px-5 py-12 outline-none sm:px-8 lg:items-center">
        <div className="mx-auto w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
