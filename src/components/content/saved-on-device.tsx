"use client";

import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Container } from "@/components/shared/container";
import { Link } from "@/i18n/navigation";
import { itemKey, withSaved } from "@/lib/content/device";
import { contentPath } from "@/lib/content/paths";
import { updateDevice, useReadingDevice } from "./reading-store";

/** Pieces saved in this browser. Nothing is shown until there are some. */
export function SavedOnDevice() {
  const t = useTranslations("Reading.saved");
  const { saved } = useReadingDevice();
  if (saved.length === 0) return null;
  return (
    <section aria-labelledby="saved-title" className="bg-white pt-14">
      <Container>
        <div className="rounded-2xl border border-line bg-canvas p-6 sm:p-8">
          <h2 id="saved-title" className="text-xl font-bold text-navy">
            {t("title")}
          </h2>
          <p className="mt-1 text-sm text-slate">{t("onDevice")}</p>
          <ul className="mt-4 grid gap-x-10 md:grid-cols-2">
            {saved.map((item) => (
              <li key={itemKey(item)} className="flex items-center gap-3 border-t border-line py-2">
                <Link href={contentPath(item)} className="min-w-0 flex-1 py-1.5 font-heading font-semibold text-navy hover:underline">
                  {item.title}
                  <span className="block text-sm font-normal text-slate">{t(item.kind)}</span>
                </Link>
                <button
                  type="button"
                  aria-label={t("remove", { title: item.title })}
                  onClick={() => updateDevice((device) => withSaved(device, item, false))}
                  className="flex size-11 shrink-0 items-center justify-center rounded-full text-slate transition-colors hover:bg-navy/5 hover:text-navy"
                >
                  <X aria-hidden="true" className="size-4.5" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
