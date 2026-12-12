import { useTranslations } from "next-intl";
import { discoverAnchors, discoverSections } from "@/lib/discover";

export function DiscoverToc() {
  const t = useTranslations("Discover");

  const items = [
    ...discoverSections.map((s) => ({ href: `#${s.slug}`, label: t(`sections.${s.key}.title`) })),
    { href: `#${discoverAnchors.reflection}`, label: t("toc.reflection") },
    { href: `#${discoverAnchors.prayer}`, label: t("toc.prayer") },
    { href: `#${discoverAnchors.nextSteps}`, label: t("toc.nextSteps") },
  ];

  return (
    <nav aria-labelledby="toc-title" className="rounded-3xl border border-line bg-white p-6 shadow-soft">
      <h2 id="toc-title" className="text-eyebrow text-slate">
        {t("toc.label")}
      </h2>
      <ol className="mt-4 space-y-0.5">
        {items.map((item, i) => (
          <li key={item.href}>
            <a
              href={item.href}
              className="group flex gap-3 rounded-xl px-2 py-2 text-sm leading-5 text-ink/75 transition-colors hover:bg-canvas hover:text-navy"
            >
              <span className="w-5 shrink-0 font-heading font-bold text-gold tabular-nums">
                {i + 1}
              </span>
              <span className="font-medium">{item.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
