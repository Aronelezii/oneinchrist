"use client";

import { Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";

export type SearchFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  className?: string;
};

export function SearchField({ label, value, onChange, placeholder, autoFocus, className }: SearchFieldProps) {
  const t = useTranslations("CommunityApp.search");
  const input = useRef<HTMLInputElement>(null);
  return (
    <div role="search" className={className}>
      <div className="relative">
        <Search aria-hidden="true" className="pointer-events-none absolute start-3.5 top-3 size-5 text-ink-muted" />
        <Input
          ref={input}
          aria-label={label}
          placeholder={placeholder ?? label}
          value={value}
          autoFocus={autoFocus}
          autoComplete="off"
          enterKeyHint="search"
          onChange={(event) => onChange(event.target.value)}
          className="ps-11 pe-11"
        />
        {value && (
          <IconButton
            label={t("clear")}
            className="absolute end-0 top-0"
            onClick={() => {
              onChange("");
              input.current?.focus();
            }}
          >
            <X aria-hidden="true" />
          </IconButton>
        )}
      </div>
    </div>
  );
}
