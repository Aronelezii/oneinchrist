"use client";

import { Bookmark, Ellipsis } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { ButtonLink } from "@/components/shared/button-link";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { planDayPath, planPath } from "@/lib/plans/paths";
import { planStats, withRestarted, withSavedPlan, withStarted, withoutPlan } from "@/lib/plans/progress";
import type { PlanSummary } from "@/lib/plans/types";
import { cn } from "@/lib/utils";
import { updatePlans, usePlans } from "./plan-store";

/**
 * Starts a plan, continues it at the first day that is not completed, or
 * opens it again when it is finished. A plain link without JavaScript.
 */
export function StartPlanButton({
  plan,
  variant = "default",
  className,
  named = false,
}: {
  plan: PlanSummary;
  variant?: "default" | "outline" | "gold";
  className?: string;
  /** Adds the plan's title for screen readers, where several buttons look the same. */
  named?: boolean;
}) {
  const t = useTranslations("PlanProgress.actions");
  const progress = usePlans().plans[plan.slug];
  const stats = planStats(plan.days, progress, null);
  const label = !progress ? t("start") : stats.currentDay ? t("continue", { day: stats.currentDay }) : t("finished");
  return (
    <ButtonLink
      href={stats.currentDay ? planDayPath(plan.slug, stats.currentDay) : planPath(plan.slug)}
      onClick={() => updatePlans((device, today) => withStarted(device, plan.slug, today))}
      variant={variant}
      size="default"
      arrow
      className={className}
    >
      {label}
      {named && <span className="sr-only">: {plan.title}</span>}
    </ButtonLink>
  );
}

export function SavePlanButton({ plan, className }: { plan: PlanSummary; className?: string }) {
  const t = useTranslations("PlanProgress.actions");
  const saved = usePlans().saved.includes(plan.slug);
  return (
    <Button
      type="button"
      variant="outline"
      aria-pressed={saved}
      onClick={() => updatePlans((device) => withSavedPlan(device, plan.slug, !saved))}
      className={className}
    >
      <Bookmark aria-hidden="true" className={cn(saved && "fill-gold text-gold")} />
      {t(saved ? "saved" : "save")}
    </Button>
  );
}

/** Beginning again, or taking a plan off the list. Both lose progress, so both ask first. */
export function PlanMenu({ plan }: { plan: PlanSummary }) {
  const t = useTranslations("PlanProgress.menu");
  const [asking, setAsking] = useState<"restart" | "remove" | null>(null);
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={t("label", { title: plan.title })}
          className="flex size-11 shrink-0 items-center justify-center rounded-full text-slate transition-colors hover:bg-navy/5 hover:text-navy"
        >
          <Ellipsis aria-hidden="true" className="size-5" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 rounded-2xl border border-line p-2 shadow-lift ring-0">
          {(["restart", "remove"] as const).map((action) => (
            <DropdownMenuItem key={action} className="rounded-xl px-3 py-2.5 font-heading font-semibold text-navy focus:bg-canvas" onClick={() => setAsking(action)}>
              {t(`${action}.action`)}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      {asking && (
        <Dialog open onOpenChange={(open) => !open && setAsking(null)}>
          <DialogContent closeLabel={t("cancel")}>
            <DialogTitle>{t(`${asking}.title`)}</DialogTitle>
            <DialogDescription>{t(`${asking}.text`, { title: plan.title })}</DialogDescription>
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <DialogClose render={<Button type="button" variant="outline" />}>{t("cancel")}</DialogClose>
              <Button
                type="button"
                onClick={() => {
                  updatePlans((device, today) =>
                    asking === "restart" ? withRestarted(device, plan.slug, today) : withoutPlan(device, plan.slug),
                  );
                  setAsking(null);
                }}
              >
                {t(`${asking}.action`)}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
