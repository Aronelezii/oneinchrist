"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import { SwitchField } from "@/components/forms/switch-field";
import { Notice } from "@/components/shared/notice";
import { Button } from "@/components/ui/button";
import { normalizeReminder, type ReminderFrequency, type ReminderSettings } from "@/lib/plans/progress";
import { cn } from "@/lib/utils";
import { dateValue } from "./reading-progress";
import { updatePlans, useDeviceTimeZone, usePlans } from "./plan-store";

const field =
  "h-12 w-full rounded-xl border border-input bg-white px-4 text-base text-ink outline-none focus-visible:border-blue focus-visible:ring-3 focus-visible:ring-blue/20 disabled:opacity-60";
const frequencies: ReminderFrequency[] = ["daily", "weekdays", "custom"];

/**
 * Reminder choices. They are only stored: nothing sends reminders yet, and
 * the notice says so. Sending needs a server job that reads these settings.
 */
export function ReadingReminderSettings() {
  const t = useTranslations("PlanProgress.reminders");
  const format = useFormatter();
  const kept = usePlans().reminder;
  const deviceZone = useDeviceTimeZone();
  const [draft, setDraft] = useState<ReminderSettings | null>(null);
  const [status, setStatus] = useState<"saved" | "notStored" | null>(null);
  const settings = draft ?? kept;
  const change = (next: Partial<ReminderSettings>) => {
    setDraft({ ...settings, ...next });
    setStatus(null);
  };
  // The list is only known in the browser; until then there is just the current choice.
  const zones = deviceZone ? Intl.supportedValuesOf("timeZone") : [];
  if (settings.timeZone && !zones.includes(settings.timeZone)) zones.unshift(settings.timeZone);
  const noDays = settings.frequency === "custom" && settings.days.length === 0;

  return (
    <section id="reminders" aria-labelledby="reminders-title" className="scroll-mt-24 rounded-2xl border border-line bg-white p-6 shadow-soft sm:p-8">
      <h2 id="reminders-title" className="text-xl font-bold text-navy">
        {t("title")}
      </h2>
      <Notice title={t("noticeTitle")} className="mt-4">
        {t("noticeText")}
      </Notice>
      <form
        className="mt-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (noDays) return;
          const stored = updatePlans((device) => ({ ...device, reminder: normalizeReminder(settings) }));
          setDraft(null);
          setStatus(stored ? "saved" : "notStored");
        }}
      >
        <SwitchField name="enabled" label={t("enabled")} hint={t("enabledHint")} checked={settings.enabled} onCheckedChange={(enabled) => change({ enabled })} />
        <fieldset disabled={!settings.enabled} className={cn("grid gap-5 border-t border-line pt-5 sm:grid-cols-2", !settings.enabled && "opacity-60")}>
          <legend className="sr-only">{t("when")}</legend>
          <div>
            <label htmlFor="reminder-time" className="mb-2 block font-heading text-sm font-semibold text-navy">
              {t("time")}
            </label>
            <input
              id="reminder-time"
              type="time"
              required
              value={settings.time}
              onChange={(event) => event.target.value && change({ time: event.target.value })}
              className={field}
            />
          </div>
          <div>
            <label htmlFor="reminder-zone" className="mb-2 block font-heading text-sm font-semibold text-navy">
              {t("timeZone")}
            </label>
            <select id="reminder-zone" value={settings.timeZone ?? ""} onChange={(event) => change({ timeZone: event.target.value || null })} className={field}>
              <option value="">{deviceZone ? t("deviceZone", { zone: deviceZone.replaceAll("_", " ") }) : t("deviceZoneUnknown")}</option>
              {zones.map((zone) => (
                <option key={zone} value={zone}>
                  {zone.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </div>
          <div role="radiogroup" aria-labelledby="reminder-frequency" className="sm:col-span-2">
            <p id="reminder-frequency" className="mb-2 font-heading text-sm font-semibold text-navy">
              {t("frequency")}
            </p>
            <div className="flex flex-wrap gap-2">
              {frequencies.map((value) => (
                <label
                  key={value}
                  className="inline-flex h-11 cursor-pointer items-center rounded-full border border-line bg-white px-4 font-heading text-sm font-semibold text-navy transition-colors has-checked:border-navy has-checked:bg-navy has-checked:text-white has-focus-visible:ring-3 has-focus-visible:ring-blue/40"
                >
                  <input type="radio" name="frequency" value={value} checked={settings.frequency === value} onChange={() => change({ frequency: value })} className="sr-only" />
                  {t(`frequencies.${value}`)}
                </label>
              ))}
            </div>
          </div>
          {settings.frequency === "custom" && (
            <div role="group" aria-label={t("days")} className="sm:col-span-2">
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4, 5, 6, 7].map((day) => {
                  // 5 January 2026 is a Monday.
                  const date = dateValue(`2026-01-${String(4 + day).padStart(2, "0")}`);
                  return (
                    <label
                      key={day}
                      className="inline-flex h-11 min-w-14 cursor-pointer items-center justify-center rounded-full border border-line bg-white px-3 font-heading text-sm font-semibold text-navy transition-colors has-checked:border-navy has-checked:bg-navy has-checked:text-white has-focus-visible:ring-3 has-focus-visible:ring-blue/40"
                    >
                      <input
                        type="checkbox"
                        checked={settings.days.includes(day)}
                        onChange={(event) =>
                          change({ days: event.target.checked ? [...settings.days, day].sort((a, b) => a - b) : settings.days.filter((d) => d !== day) })
                        }
                        className="sr-only"
                        aria-label={format.dateTime(date, { weekday: "long", timeZone: "UTC" })}
                      />
                      {format.dateTime(date, { weekday: "short", timeZone: "UTC" })}
                    </label>
                  );
                })}
              </div>
              {noDays && (
                <p role="alert" className="mt-2 text-sm text-destructive">
                  {t("noDays")}
                </p>
              )}
            </div>
          )}
        </fieldset>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={draft === null || noDays}>
            {t("save")}
          </Button>
          <p role="status" className="text-sm text-slate">
            {status && t(status)}
          </p>
        </div>
      </form>
    </section>
  );
}
