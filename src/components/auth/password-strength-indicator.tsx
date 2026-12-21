"use client";

import { useTranslations } from "next-intl";
import { passwordStrength, type PasswordStrength } from "@/lib/validation/auth";
import { cn } from "@/lib/utils";

const levels = ["empty", "weak", "fair", "good", "strong"] as const;

const tone: Record<PasswordStrength, string> = {
  0: "bg-line",
  1: "bg-destructive",
  2: "bg-gold",
  3: "bg-blue",
  4: "bg-success",
};

/**
 * Four-segment strength meter shown under new-password fields. It guides;
 * the password policy (see PasswordChecklist) is what the server enforces.
 */
export function PasswordStrengthIndicator({ password, className }: { password: string; className?: string }) {
  const t = useTranslations("Auth.passwordStrength");
  const score = passwordStrength(password);
  const level = levels[score];

  return (
    <div className={cn("space-y-1.5", className)}>
      <div aria-hidden="true" className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((segment) => (
          <span
            key={segment}
            className={cn(
              "h-1.5 rounded-full transition-colors duration-300 motion-reduce:transition-none",
              score >= segment ? tone[score] : "bg-line",
            )}
          />
        ))}
      </div>
      <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-[0.8rem] text-slate" aria-live="polite">
        <span>
          {t("label")}: <span className="font-semibold text-navy">{t(`levels.${level}`)}</span>
        </span>
        {score > 0 && score < 3 && <span>{t("hint")}</span>}
      </p>
    </div>
  );
}
