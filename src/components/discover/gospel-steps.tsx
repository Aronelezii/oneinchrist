import { HeartPulse, Link2Off, Sparkles, Sunrise } from "lucide-react";
import { useTranslations } from "next-intl";
import { discoverAnchors } from "@/lib/discover";

const steps = [
  { key: "created", icon: Sunrise },
  { key: "separated", icon: Link2Off },
  { key: "rescued", icon: HeartPulse },
  { key: "restored", icon: Sparkles },
] as const;

export function GospelSteps() {
  const t = useTranslations("Discover.steps");

  return (
    <section
      id={discoverAnchors.gospel}
      aria-labelledby="gospel-steps-title"
      className="scroll-mt-28 rounded-[2rem] bg-navy-deep p-7 text-white sm:p-10"
    >
      <h2 id="gospel-steps-title" className="text-2xl font-extrabold sm:text-3xl">
        {t("title")}
      </h2>
      <p className="mt-2 text-white/70">{t("description")}</p>
      <ol className="mt-8 grid gap-4 sm:grid-cols-2">
        {steps.map(({ key, icon: Icon }, i) => (
          <li key={key} className="rounded-2xl bg-white/5 p-5 ring-1 ring-white/10">
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-xl bg-gold text-navy-deep">
                <Icon aria-hidden="true" className="size-4.5" />
              </span>
              <span className="font-heading text-xs font-bold tracking-widest text-white/40">
                0{i + 1}
              </span>
            </div>
            <h3 className="mt-4 text-lg font-bold">{t(`items.${key}.title`)}</h3>
            <p className="mt-1 text-sm leading-6 text-white/70">{t(`items.${key}.description`)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
