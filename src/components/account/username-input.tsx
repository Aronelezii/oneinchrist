"use client";

import { CircleCheck, CircleX, LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { inputClass, type ControlProps } from "@/components/forms/form-field";
import { Input } from "@/components/ui/input";
import { checkUsernameAction } from "@/lib/account/actions";
import { usernameSchema } from "@/lib/validation/profile";
import { cn } from "@/lib/utils";

type CheckResult = { candidate: string; available: boolean; taken: boolean };

/**
 * Username input with a debounced availability check. The check is only a
 * hint: uniqueness is enforced by the database and re-checked on save.
 */
export function UsernameInput({
  controlProps,
  defaultValue,
  currentUsername,
  onChange,
}: {
  controlProps: ControlProps;
  defaultValue?: string;
  currentUsername?: string | null;
  onChange?: () => void;
}) {
  const t = useTranslations("Account.profileForm");
  const tv = useTranslations("Validation");
  const [value, setValue] = useState(defaultValue ?? "");
  const [result, setResult] = useState<CheckResult | null>(null);

  const candidate = value.trim().toLowerCase();
  const shouldCheck = candidate !== currentUsername && usernameSchema.safeParse(candidate).success;

  useEffect(() => {
    if (!shouldCheck) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      const response = await checkUsernameAction(candidate);
      if (!cancelled) {
        setResult({ candidate, available: response.available, taken: response.reason === "usernameTaken" });
      }
    }, 450);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [candidate, shouldCheck]);

  const current = shouldCheck && result?.candidate === candidate ? result : null;
  const checking = shouldCheck && !current;

  return (
    <div>
      <div className="relative">
        <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate">
          @
        </span>
        <Input
          {...controlProps}
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          maxLength={30}
          value={value}
          onChange={(e) => {
            setValue(e.target.value.toLowerCase());
            onChange?.();
          }}
          className={cn(inputClass, "pl-9")}
        />
      </div>
      <p aria-live="polite" className="mt-2 min-h-5 text-sm">
        {checking && (
          <span className="flex items-center gap-1.5 text-slate">
            <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin motion-reduce:animate-none" />
            {t("usernameChecking")}
          </span>
        )}
        {current?.available && (
          <span className="flex items-center gap-1.5 font-medium text-success">
            <CircleCheck aria-hidden="true" className="size-4" />
            {t("usernameAvailable")}
          </span>
        )}
        {current?.taken && (
          <span className="flex items-center gap-1.5 font-medium text-destructive">
            <CircleX aria-hidden="true" className="size-4" />
            {tv("usernameTaken")}
          </span>
        )}
      </p>
    </div>
  );
}
