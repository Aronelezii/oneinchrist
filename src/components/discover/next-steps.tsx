import { BookOpen, Church, MessageCircleHeart, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/shared/button-link";
import { Eyebrow } from "@/components/shared/eyebrow";
import { Link } from "@/i18n/navigation";
import { passagePath } from "@/lib/bible/reference";
import { getDefaultTranslation } from "@/lib/bible/translations";
import { discoverAnchors } from "@/lib/discover";
import { routes } from "@/lib/site";

const steps = [
  { key: "read", icon: BookOpen },
  { key: "pray", icon: MessageCircleHeart },
  { key: "church", icon: Church },
  { key: "tell", icon: Users },
] as const;

export function NextSteps() {
  const t = useTranslations("Discover.nextSteps");

  return (
    <section id={discoverAnchors.nextSteps} aria-labelledby="next-steps-title" className="scroll-mt-28">
      <Eyebrow>{t("eyebrow")}</Eyebrow>
      <h2 id="next-steps-title" className="mt-3 text-3xl font-extrabold text-navy sm:text-4xl">
        {t("title")}
      </h2>
      <p className="mt-3 text-lg leading-8 text-slate">{t("description")}</p>
      <ol className="mt-8 grid gap-4 sm:grid-cols-2">
        {steps.map(({ key, icon: Icon }, i) => (
          <li key={key} className="group relative rounded-2xl border border-line bg-white p-6 shadow-soft">
            <div className="flex items-center justify-between">
              <Icon aria-hidden="true" className="size-6 text-blue" />
              <span className="font-heading text-sm font-bold text-gold">0{i + 1}</span>
            </div>
            <h3 className="mt-4 text-lg font-bold text-navy">
              {key === "read" ? (
                <Link
                  href={passagePath(getDefaultTranslation().id, "JHN", 1)}
                  className="underline decoration-gold decoration-2 underline-offset-4 after:absolute after:inset-0 after:rounded-2xl group-hover:text-blue"
                >
                  {t(`items.${key}.title`)}
                </Link>
              ) : (
                t(`items.${key}.title`)
              )}
            </h3>
            <p className="mt-2 text-[0.95rem] leading-7 text-slate">{t(`items.${key}.description`)}</p>
          </li>
        ))}
      </ol>
      <div className="mt-8 rounded-2xl bg-gold-soft/45 p-6 sm:p-8">
        <h3 className="text-xl font-bold text-navy">{t("contactTitle")}</h3>
        <p className="mt-2 leading-7 text-ink/75">{t("contactDescription")}</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={routes.contact} size="default" arrow>
            {t("contactCta")}
          </ButtonLink>
          <ButtonLink href={routes.statementOfFaith} size="default" variant="outline">
            {t("faithCta")}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
