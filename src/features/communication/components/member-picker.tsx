"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { MemberPicture } from "@/features/community/components/member-picture";
import { SearchField } from "@/features/community/components/search-field";
import type { Member } from "@/features/community/types/community";
import { memberMatches } from "@/features/community/utils/search";

type MemberPickerProps = { members: readonly Member[]; selected: string[]; onChange: (selected: string[]) => void; error?: string };

/** Choose any number of people. Those already chosen stay chosen while searching. */
export function MemberPicker({ members, selected, onChange, error }: MemberPickerProps) {
  const t = useTranslations("Messaging");
  const [query, setQuery] = useState("");
  const shown = members.filter((member) => memberMatches(member, query));
  return (
    <fieldset>
      <legend className="flex w-full justify-between gap-3 text-body-sm font-medium">{t("groupForm.members")}</legend>
      <p role="status" className="mb-2 text-caption text-ink-muted">
        {t("groupForm.selected", { count: selected.length })}
      </p>
      <SearchField label={t("groupForm.searchMembers")} value={query} onChange={setQuery} />
      <div className="mt-2 max-h-60 overflow-y-auto rounded-md border p-1">
        {shown.map(({ id, name }) => (
          <label key={id} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-sm px-2 hover:bg-surface-muted has-checked:bg-sage-soft">
            <input
              type="checkbox"
              checked={selected.includes(id)}
              onChange={(event) => onChange(event.target.checked ? [...selected, id] : selected.filter((item) => item !== id))}
              className="size-4.5 shrink-0 accent-primary"
            />
            <MemberPicture member={members.find((member) => member.id === id) ?? null} size="sm" />
            <span className="text-body-sm">{name}</span>
          </label>
        ))}
        {shown.length === 0 && <p className="p-3 text-body-sm text-ink-muted">{t("new.none")}</p>}
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-caption font-medium text-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}
