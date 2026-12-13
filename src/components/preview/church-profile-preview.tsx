import { CalendarDays, Church, MapPin } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

/** Static, clearly generic example of a future church profile. */
export function ChurchProfilePreview() {
  const t = useTranslations("ChurchesPage.profile");

  return (
    <figure>
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-lift">
        <div aria-hidden="true" className="h-24 bg-gradient-to-r from-navy to-blue" />
        <div className="px-6 pb-7 sm:px-8">
          <div className="-mt-9 flex items-end justify-between gap-3">
            <span className="flex size-18 items-center justify-center rounded-2xl border-4 border-white bg-canvas text-navy shadow-soft">
              <Church aria-hidden="true" className="size-8" />
            </span>
            <span className="rounded-full bg-gold-soft/70 px-3 py-1 font-heading text-[0.7rem] font-bold tracking-wider text-navy uppercase">
              {t("label")}
            </span>
          </div>
          <p className="mt-4 font-heading text-xl font-bold text-navy">{t("name")}</p>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate">
            <MapPin aria-hidden="true" className="size-4" />
            {t("location")}
          </p>
          <div aria-hidden="true" className="mt-5 flex gap-1 border-b border-line">
            {[t("about"), t("events"), t("resources")].map((tab, i) => (
              <span
                key={tab}
                className={cn(
                  "px-3 pb-2.5 font-heading text-sm font-semibold",
                  i === 1 ? "border-b-2 border-gold text-navy" : "text-slate",
                )}
              >
                {tab}
              </span>
            ))}
          </div>
          <div aria-hidden="true" className="mt-5 space-y-3">
            {[0, 1].map((i) => (
              <div key={i} className="flex items-center gap-4 rounded-xl bg-canvas p-4">
                <span className="flex size-10 items-center justify-center rounded-lg bg-white text-blue">
                  <CalendarDays className="size-5" />
                </span>
                <span className="flex flex-1 flex-col gap-2">
                  <span className="h-2 w-2/3 rounded-full bg-navy/15" />
                  <span className="h-2 w-1/3 rounded-full bg-line" />
                </span>
              </div>
            ))}
          </div>
          <span aria-hidden="true" className="mt-5 block rounded-full bg-navy py-2.5 text-center font-heading text-sm font-semibold text-white">
            {t("follow")}
          </span>
        </div>
      </div>
      <figcaption className="mt-5 text-center text-sm leading-6 text-slate">{t("caption")}</figcaption>
    </figure>
  );
}
