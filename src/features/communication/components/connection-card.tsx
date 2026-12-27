"use client";

import type { ReactNode } from "react";
import { MemberPicture } from "@/features/community/components/member-picture";
import type { Member } from "@/features/community/types/community";
import { useCommunicationActions } from "../hooks/use-communication";
import { useCountryName } from "../hooks/use-country-name";

type ConnectionCardProps = {
  member: Member;
  /** A line under the country, such as the date of a request. */
  detail?: ReactNode;
  note?: string;
  menu?: ReactNode;
  /** Buttons at the bottom. */
  children: ReactNode;
};

/** A person in a list of connections, requests or suggestions. The name opens a short profile. */
export function ConnectionCard({ member, detail, note, menu, children }: ConnectionCardProps) {
  const country = useCountryName(member);
  const { open } = useCommunicationActions();
  return (
    <article className="flex h-full flex-col rounded-lg border bg-surface p-5">
      <div className="flex items-start gap-3">
        <MemberPicture member={member} />
        <div className="min-w-0 flex-1">
          <h3 className="text-heading-4">
            <button
              type="button"
              onClick={(event) => open({ type: "profile", member: member.id }, event.currentTarget)}
              className="cursor-pointer rounded-sm py-1 text-start underline-offset-4 hover:underline"
            >
              {member.name}
            </button>
          </h3>
          <p className="text-caption text-ink-muted">{country}</p>
        </div>
        {menu}
      </div>
      <p className="mt-3 text-body-sm">{member.bio}</p>
      {note && <p className="mt-3 rounded-lg rounded-es-sm bg-surface-muted px-4 py-3 text-body-sm">{note}</p>}
      {detail && <p className="mt-2 text-caption text-ink-muted">{detail}</p>}
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">{children}</div>
    </article>
  );
}

export function CardGrid({ children }: { children: ReactNode }) {
  return <ul className="grid gap-4 md:grid-cols-2">{children}</ul>;
}

export function EmptyLine({ children }: { children: ReactNode }) {
  return <p className="rounded-lg border border-dashed border-line-strong px-5 py-6 text-body-sm text-ink-muted">{children}</p>;
}
