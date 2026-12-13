"use client";

import { Check, Circle } from "lucide-react";
import { useTranslations } from "next-intl";
import { passwordChecks, passwordPolicy } from "@/lib/validation/auth";
import { cn } from "@/lib/utils";

/** Live checklist of the password policy, updated as the user types. */
export function PasswordChecklist({ password, id }: { password: string; id?: string }) {
  const t = useTranslations("Auth.passwordRules");
  const checks = passwordChecks(password);
  const items = [
    { key: "length", label: t("length", { min: passwordPolicy.min, max: passwordPolicy.max }), ok: checks.length },
    { key: "letter", label: t("letter"), ok: checks.letter },
    { key: "number", label: t("number"), ok: checks.number },
  ];

  return (
    <div id={id}>
      <p className="sr-only">{t("title")}</p>
      <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
        {items.map((item) => (
          <li
            key={item.key}
            className={cn(
              "flex items-center gap-1.5 text-[0.8rem] transition-colors",
              item.ok ? "font-medium text-success" : "text-slate",
            )}
          >
            {item.ok ? (
              <Check aria-hidden="true" className="size-3.5" strokeWidth={3} />
            ) : (
              <Circle aria-hidden="true" className="size-3" />
            )}
            {item.label}
            <span className="sr-only">: {item.ok ? t("met") : t("notMet")}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
