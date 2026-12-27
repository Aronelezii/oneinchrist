import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";

/** Outermost first. The circles share their lowest point, which leaves room for each label at the top. */
const rings = [
  { key: "nations", className: "w-full bg-forest pt-[8%] text-on-dark" },
  { key: "region", className: "w-[76%] bg-green pt-[6%] text-on-dark" },
  { key: "city", className: "w-[52%] bg-sage pt-[5%] text-forest" },
  { key: "home", className: "w-[28%] items-center bg-canvas text-forest sm:text-heading-4" },
] as const;

/** The outward movement of Acts 1:8, from your street to every nation. */
export function OutwardRings({ className }: { className?: string }) {
  const t = useTranslations("Missions.rings");
  return (
    <div role="img" aria-label={t("label")} className={cn("relative aspect-square", className)}>
      {rings.map(({ key, className: ring }) => (
        <div
          key={key}
          className={cn(
            "absolute bottom-0 left-1/2 flex aspect-square -translate-x-1/2 justify-center rounded-full px-1 text-center text-body-sm font-medium sm:text-heading-3",
            ring,
          )}
        >
          {t(`items.${key}`)}
        </div>
      ))}
    </div>
  );
}
