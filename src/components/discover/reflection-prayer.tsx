import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/shared/button-link";
import { Eyebrow } from "@/components/shared/eyebrow";
import { discoverAnchors } from "@/lib/discover";

export function Reflection() {
  const t = useTranslations("Discover.reflection");
  const questions = t.raw("questions") as string[];

  return (
    <section
      id={discoverAnchors.reflection}
      aria-labelledby="reflection-title"
      className="scroll-mt-28 rounded-[2rem] border border-line bg-white p-7 shadow-soft sm:p-10"
    >
      <Eyebrow>{t("eyebrow")}</Eyebrow>
      <h2 id="reflection-title" className="mt-3 text-3xl font-extrabold text-navy">
        {t("title")}
      </h2>
      <p className="mt-3 text-lg leading-8 text-slate">{t("description")}</p>
      <ul className="mt-8 space-y-4">
        {questions.map((q) => (
          <li key={q} className="flex gap-4 font-serif text-lg leading-8 text-navy italic sm:text-xl">
            <span aria-hidden="true" className="mt-4 h-px w-6 shrink-0 bg-gold" />
            {q}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Prayer({ startLabel }: { startLabel: string }) {
  const t = useTranslations("Discover.prayer");
  const lines = t.raw("text") as string[];

  return (
    <section
      id={discoverAnchors.prayer}
      aria-labelledby="prayer-title"
      className="relative scroll-mt-28 overflow-hidden rounded-[2rem] bg-gradient-to-br from-navy to-navy-deep p-7 text-white sm:p-12"
    >
      <div aria-hidden="true" className="absolute inset-0 bg-grain opacity-50" />
      <div className="relative">
        <Eyebrow tone="light">{t("eyebrow")}</Eyebrow>
        <h2 id="prayer-title" className="mt-3 text-3xl font-extrabold sm:text-4xl">
          {t("title")}
        </h2>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-white/75">{t("description")}</p>
        <div className="mt-8 space-y-3 border-l-2 border-gold/70 pl-6 font-serif text-xl leading-9 text-white sm:text-2xl sm:leading-10">
          {lines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <p className="mt-8 max-w-2xl leading-7 text-white/70">{t("note")}</p>
        <ButtonLink href={`#${discoverAnchors.nextSteps}`} variant="gold" arrow className="mt-8">
          {startLabel}
        </ButtonLink>
      </div>
    </section>
  );
}
