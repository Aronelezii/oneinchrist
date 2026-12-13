import { BookOpen, ListChecks, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

/** Static design preview of the planned Bible reader (no functionality). */
export function BibleReaderPreview() {
  const t = useTranslations("BiblePage.preview");
  const tVerse = useTranslations("Scripture.john3_16");

  const tabs = [
    { icon: BookOpen, label: t("read"), active: true },
    { icon: Search, label: t("search") },
    { icon: ListChecks, label: t("plans") },
  ];

  return (
    <figure>
      <div className="rounded-2xl border border-line bg-white p-3 shadow-lift sm:p-4">
        <div aria-hidden="true" className="flex flex-wrap items-center justify-between gap-3 px-2 pt-1 pb-3">
          <div className="flex gap-1">
            {tabs.map(({ icon: Icon, label, active }) => (
              <span
                key={label}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-heading text-xs font-semibold",
                  active ? "bg-navy text-white" : "text-slate",
                )}
              >
                <Icon className="size-3.5" />
                {label}
              </span>
            ))}
          </div>
          <span className="rounded-full bg-gold-soft/70 px-3 py-1 font-heading text-[0.7rem] font-bold tracking-wider text-navy uppercase">
            {t("label")}
          </span>
        </div>
        <div className="rounded-xl bg-canvas px-6 py-8 sm:px-10 sm:py-10">
          <p className="font-heading text-sm font-bold tracking-wider text-blue uppercase">{t("book")}</p>
          <div aria-hidden="true" className="mt-6 space-y-2.5">
            {[100, 94, 78].map((w) => (
              <span key={w} className="block h-2 rounded-full bg-line" style={{ width: `${w}%` }} />
            ))}
          </div>
          <p className="mt-6 rounded-lg bg-gold-soft/50 px-4 py-3 font-serif text-lg leading-9 text-navy sm:text-xl">
            <sup className="mr-1 font-heading text-xs font-bold text-gold">{t("verseNumber")}</sup>
            {tVerse("text")}
          </p>
          <div aria-hidden="true" className="mt-6 space-y-2.5">
            {[97, 88, 60].map((w) => (
              <span key={w} className="block h-2 rounded-full bg-line" style={{ width: `${w}%` }} />
            ))}
          </div>
        </div>
      </div>
      <figcaption className="mt-5 text-center text-sm leading-6 text-slate">{t("caption")}</figcaption>
    </figure>
  );
}
