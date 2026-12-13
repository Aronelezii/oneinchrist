import { Check } from "lucide-react";
import { useTranslations } from "next-intl";

/** Static outline of an example discipleship journey (not interactive). */
export function JourneyPreview() {
  const t = useTranslations("GrowPage.journey");
  const steps = t.raw("steps") as string[];

  return (
    <figure>
      <div className="rounded-2xl border border-line bg-white p-6 shadow-lift sm:p-8">
        <div className="flex items-center justify-between gap-3">
          <p className="font-heading text-lg font-bold text-navy">{t("title")}</p>
          <span className="shrink-0 rounded-full bg-gold-soft/70 px-3 py-1 font-heading text-[0.7rem] font-bold tracking-wider text-navy uppercase">
            {t("label")}
          </span>
        </div>
        <ol className="relative mt-7 space-y-5 before:absolute before:top-2 before:bottom-2 before:left-[0.9rem] before:w-px before:bg-line">
          {steps.map((step, i) => (
            <li key={step} className="relative flex items-center gap-4">
              <span
                aria-hidden="true"
                className={
                  i === 0
                    ? "z-10 flex size-7.5 items-center justify-center rounded-full bg-navy text-white"
                    : "z-10 flex size-7.5 items-center justify-center rounded-full border border-line bg-white font-heading text-xs font-bold text-slate"
                }
              >
                {i === 0 ? <Check className="size-4" /> : i + 1}
              </span>
              <span className="font-heading font-semibold text-navy">{step}</span>
            </li>
          ))}
        </ol>
      </div>
      <figcaption className="mt-5 text-center text-sm leading-6 text-slate">{t("caption")}</figcaption>
    </figure>
  );
}
