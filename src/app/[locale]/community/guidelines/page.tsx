import { Ban, Flag, HeartHandshake, MessagesSquare, Scale, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { SocialPageHeader } from "@/components/social/page-header";
import type { AppLocale } from "@/i18n/routing";
import { buildPrivatePageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/community/guidelines">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "guidelines", index: true });
}

const sections = [
  { key: "welcome", icon: HeartHandshake },
  { key: "prohibited", icon: Ban },
  { key: "disagreement", icon: MessagesSquare },
  { key: "reporting", icon: Flag },
  { key: "decisions", icon: Scale },
  { key: "controls", icon: ShieldCheck },
] as const;

/** Sections whose messages include a bullet list. */
const listKeys = new Set<string>(["welcome", "prohibited"]);

export default function GuidelinesPage() {
  const t = useTranslations("Social.guidelines");
  return (
    <article className="mx-auto max-w-2xl">
      <SocialPageHeader eyebrow={t("eyebrow")} title={t("title")} description={t("intro")} />
      <div className="space-y-4">
        {sections.map(({ key, icon: Icon }) => (
          <section key={key} aria-labelledby={`guideline-${key}`} className="rounded-2xl border border-line bg-white p-6 shadow-soft sm:p-7">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-gold-soft/60 text-[#7a5f22]">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <h2 id={`guideline-${key}`} className="font-heading text-lg font-bold text-navy">
                {t(`${key}.title`)}
              </h2>
            </div>
            <p className="mt-3 leading-7 text-ink/85">{t(`${key}.text`)}</p>
            {listKeys.has(key) && (
              <ul className="mt-3 space-y-2">
                {(t.raw(`${key}.items` as "welcome.items") as string[]).map((item) => (
                  <li key={item} className="flex gap-2.5 leading-7 text-ink/85">
                    <span aria-hidden="true" className="mt-3 size-1.5 shrink-0 rounded-full bg-gold" />
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
      <p className="mt-6 px-2 text-sm leading-6 text-slate">{t("updated")}</p>
    </article>
  );
}
