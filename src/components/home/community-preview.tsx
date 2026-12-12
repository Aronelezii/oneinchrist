import { HandHeart, Home, MessageCircle, UsersRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

/**
 * A static, illustrative design preview of the future community product.
 * It contains no real posts, people or interactive features.
 */
export function CommunityPreview() {
  const t = useTranslations("Home.community.preview");

  const posts = [
    { label: t("testimony"), accent: "bg-gold", lines: [92, 100, 64], footer: "replies" },
    { label: t("prayer"), accent: "bg-blue", lines: [100, 78], footer: "praying" },
    { label: t("encouragement"), accent: "bg-success", lines: [86, 52], footer: "replies" },
  ] as const;

  return (
    <figure className="relative">
      <div
        aria-hidden="true"
        className="absolute -inset-6 -z-0 rounded-[2.5rem] bg-gradient-to-br from-canvas via-white to-gold-soft/40"
      />
      <div aria-hidden="true" className="relative rounded-[2rem] border border-line bg-white p-3 shadow-lift sm:p-4">
        {/* Window chrome */}
        <div className="flex items-center justify-between px-2 pt-1 pb-3">
          <div className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-line" />
            <span className="size-2.5 rounded-full bg-line" />
            <span className="size-2.5 rounded-full bg-line" />
          </div>
          <span className="rounded-full bg-gold-soft/70 px-3 py-1 font-heading text-[0.7rem] font-bold tracking-wider text-navy uppercase">
            {t("label")}
          </span>
        </div>

        <div className="grid gap-3 rounded-[1.5rem] bg-canvas p-3 sm:grid-cols-[9.5rem_1fr] sm:p-4">
          {/* Sidebar */}
          <div className="hidden flex-col gap-1 sm:flex">
            {[
              { icon: Home, label: t("feed"), active: true },
              { icon: HandHeart, label: t("prayer") },
              { icon: UsersRound, label: t("group") },
            ].map(({ icon: Icon, label, active }) => (
              <span
                key={label}
                className={cn(
                  "flex items-center gap-2 rounded-xl px-3 py-2 font-heading text-xs font-semibold",
                  active ? "bg-white text-navy shadow-soft" : "text-slate",
                )}
              >
                <Icon className="size-4" />
                {label}
              </span>
            ))}
            <div className="mt-4 rounded-xl bg-navy p-3 text-white">
              <span className="font-heading text-[0.7rem] font-bold tracking-wider text-gold uppercase">
                {t("groupName")}
              </span>
              <div className="mt-3 flex -space-x-2">
                {["bg-gold", "bg-blue", "bg-white", "bg-success"].map((c) => (
                  <span key={c} className={cn("size-6 rounded-full border-2 border-navy", c)} />
                ))}
              </div>
              <span className="mt-3 block rounded-lg bg-white/10 py-1.5 text-center font-heading text-[0.7rem] font-semibold">
                {t("join")}
              </span>
            </div>
          </div>

          {/* Feed */}
          <div className="flex flex-col gap-3">
            {posts.map((post, i) => (
              <div key={i} className="rounded-2xl border border-line bg-white p-4 sm:p-5">
                <div className="flex items-center gap-3">
                  <span className="size-9 rounded-full bg-gradient-to-br from-navy/15 to-blue/25" />
                  <span className="flex flex-col gap-1.5">
                    <span className="h-2 w-24 rounded-full bg-navy/15" />
                    <span className="h-2 w-14 rounded-full bg-line" />
                  </span>
                  <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-canvas px-2.5 py-1 font-heading text-[0.7rem] font-bold text-navy">
                    <span className={cn("size-1.5 rounded-full", post.accent)} />
                    {post.label}
                  </span>
                </div>
                <div className="mt-4 space-y-2">
                  {post.lines.map((w, j) => (
                    <span key={j} className="block h-2 rounded-full bg-line" style={{ width: `${w}%` }} />
                  ))}
                </div>
                <div className="mt-4 flex items-center gap-2 text-xs font-medium text-slate">
                  {post.footer === "praying" ? (
                    <HandHeart className="size-4 text-blue" />
                  ) : (
                    <MessageCircle className="size-4 text-blue" />
                  )}
                  {post.footer === "praying" ? t("prayingCount") : t("replies")}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <figcaption className="relative mt-8 text-center text-sm leading-6 text-slate">
        {t("disclaimer")}
      </figcaption>
    </figure>
  );
}
