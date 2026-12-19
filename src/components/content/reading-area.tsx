"use client";

import { AArrowDown, AArrowUp, Bookmark, Check, NotebookPen, Share2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { ReadingProgress } from "@/components/bible/reading-progress";
import { deviceLimits, itemKey, withSaved, type SavedItem } from "@/lib/content/device";
import { cn } from "@/lib/utils";
import { updateDevice, useReadingDevice } from "./reading-store";

/** Text sizes, as a multiple of the normal one. */
export const textScales = [0.9, 1, 1.15, 1.3];

const toolClass =
  "inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-full px-2.5 font-heading text-sm font-semibold text-navy transition-colors hover:bg-navy/5 disabled:opacity-35 disabled:hover:bg-transparent";

/** Shares the page’s address (or another one), or copies it where there is no share sheet. */
export async function sharePage(title: string, address?: string): Promise<"copied" | "failed" | null> {
  const url = address ?? window.location.href.split("#")[0];
  try {
    if (typeof navigator.share === "function") {
      await navigator.share({ title, url });
      return null;
    }
    await navigator.clipboard.writeText(url);
    return "copied";
  } catch (error) {
    return (error as Error)?.name === "AbortError" ? null : "failed";
  }
}

/** A piece being read, under a toolbar with reading progress, text size, saving and sharing. */
export function ReadingArea({ item, children }: { item: SavedItem; children: React.ReactNode }) {
  const t = useTranslations("Reading");
  const text = useRef<HTMLDivElement>(null);
  const device = useReadingDevice();
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(""), 3500);
    return () => clearTimeout(timer);
  }, [status]);
  const saved = device.saved.some((s) => itemKey(s) === itemKey(item));

  const resize = (step: number) => {
    const textSize = Math.min(deviceLimits.maxTextSize, Math.max(0, device.textSize + step));
    updateDevice((d) => ({ ...d, textSize }));
    setStatus(t("tools.sizeStatus", { percent: Math.round(textScales[textSize] * 100) }));
  };
  const toggleSaved = () => {
    const kept = updateDevice((d) => withSaved(d, item, !saved));
    setStatus(saved ? t("tools.removed") : t(kept ? "tools.savedStatus" : "tools.notStored"));
  };
  const share = async () => {
    const result = await sharePage(item.title);
    if (result) setStatus(t(`tools.${result}`));
  };

  return (
    <div ref={text} style={{ "--reading-scale": textScales[device.textSize], "--reader-accent": "var(--color-gold)" } as React.CSSProperties}>
      <div className="sticky top-18 z-30 border-b border-line bg-white/95 backdrop-blur-sm print:hidden">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-1 px-3 sm:px-8">
          <p className="hidden min-w-0 flex-1 truncate font-heading text-sm font-semibold text-slate md:block">{item.title}</p>
          <div role="toolbar" aria-label={t("tools.label")} className="flex flex-1 items-center justify-between gap-1 md:flex-none md:justify-end">
            <div className="flex">
              <button type="button" className={toolClass} aria-label={t("tools.smaller")} title={t("tools.smaller")} disabled={device.textSize === 0} onClick={() => resize(-1)}>
                <AArrowDown aria-hidden="true" className="size-5" />
              </button>
              <button type="button" className={toolClass} aria-label={t("tools.larger")} title={t("tools.larger")} disabled={device.textSize === deviceLimits.maxTextSize} onClick={() => resize(1)}>
                <AArrowUp aria-hidden="true" className="size-5" />
              </button>
            </div>
            <div className="flex">
              <button type="button" className={toolClass} aria-pressed={saved} aria-label={t("tools.save")} title={t("tools.save")} onClick={toggleSaved}>
                <Bookmark aria-hidden="true" className={cn("size-4.5", saved && "fill-gold text-gold")} />
                <span className="max-sm:hidden">{t("tools.save")}</span>
              </button>
              <a href="#notes" className={toolClass} aria-label={t("tools.notes")} title={t("tools.notes")}>
                <NotebookPen aria-hidden="true" className="size-4.5" />
                <span className="max-sm:hidden">{t("tools.notes")}</span>
              </a>
              <button type="button" className={toolClass} aria-label={t("tools.share")} title={t("tools.share")} onClick={share}>
                <Share2 aria-hidden="true" className="size-4.5" />
                <span className="max-sm:hidden">{t("tools.share")}</span>
              </button>
            </div>
          </div>
        </div>
        <ReadingProgress target={text} />
        <p
          role="status"
          className={cn(
            status
              ? "absolute top-full right-3 mt-2 animate-in rounded-full bg-navy px-4 py-2 font-heading text-sm font-semibold text-white shadow-lift duration-200 fade-in sm:right-8"
              : "sr-only",
          )}
        >
          {status}
        </p>
      </div>
      {children}
    </div>
  );
}

/** Copies a passage or a list of references, and says so. */
export function CopyButton({ text, label, className }: { text: string; label: string; className?: string }) {
  const t = useTranslations("Reading.tools");
  const [state, setState] = useState<"idle" | "copiedText" | "failed">("idle");
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setState("copiedText");
        } catch {
          setState("failed");
        }
        setTimeout(() => setState("idle"), 2500);
      }}
      className={cn(
        "inline-flex h-10 items-center gap-1.5 rounded-full border border-line bg-white px-4 font-heading text-sm font-semibold text-navy transition-colors hover:border-navy/30 print:hidden",
        className,
      )}
    >
      {state === "copiedText" && <Check aria-hidden="true" className="size-4 text-success" />}
      <span aria-live="polite">{state === "idle" ? label : t(state)}</span>
    </button>
  );
}
