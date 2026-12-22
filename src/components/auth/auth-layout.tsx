import { Check } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { LogoMark } from "@/components/brand/logo-mark";
import { Container } from "@/components/shared/container";
import { quotedTranslation } from "@/lib/scripture-quotes";
import { AuthCard } from "./auth-card";

/**
 * Two-panel frame for sign-in and sign-up pages: a brand panel with a verse
 * (large screens only) beside the form card.
 */
export function AuthLayout({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description?: React.ReactNode;
  children: React.ReactNode;
}) {
  const t = useTranslations("Auth.shell");
  const tVerse = useTranslations("Scripture.matthew11_28");
  const locale = useLocale();
  const points = t.raw("points") as string[];

  return (
    <div className="bg-canvas">
      <Container className="grid gap-8 py-10 sm:py-14 lg:grid-cols-12 lg:gap-10 lg:py-20">
        <aside className="relative hidden overflow-hidden rounded-2xl bg-navy p-10 text-white lg:col-span-5 lg:flex lg:flex-col">
          <div aria-hidden="true" className="absolute inset-0 bg-grain opacity-50" />
          <div aria-hidden="true" className="absolute -right-24 -bottom-24 size-72 rounded-full border border-white/10" />
          <div aria-hidden="true" className="absolute -right-10 -bottom-10 size-44 rounded-full border border-gold/25" />
          <div className="relative">
            <LogoMark className="size-11 [&_rect]:fill-white/10" />
            <p className="mt-10 font-heading text-3xl leading-tight font-extrabold text-balance">{t("title")}</p>
            <p className="mt-5 leading-7 text-white/75">{t("body")}</p>
            <ul className="mt-8 space-y-3">
              {points.map((point) => (
                <li key={point} className="flex items-center gap-3 text-[0.95rem] text-white/90">
                  <span className="flex size-6 items-center justify-center rounded-full bg-gold/15 text-gold">
                    <Check aria-hidden="true" className="size-3.5" strokeWidth={3} />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
          </div>
          <figure className="relative mt-auto border-t border-white/10 pt-8">
            <blockquote lang={quotedTranslation[locale].language} className="font-serif text-lg leading-8 text-white/90 italic">{tVerse("text")}</blockquote>
            <figcaption className="mt-3 font-heading text-sm font-semibold text-gold">{tVerse("reference")}</figcaption>
          </figure>
        </aside>

        <section className="lg:col-span-7">
          <AuthCard eyebrow={eyebrow} title={title} description={description}>
            {children}
          </AuthCard>
        </section>
      </Container>
    </div>
  );
}
