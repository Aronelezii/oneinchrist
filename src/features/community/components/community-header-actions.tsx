import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";
import { NotificationsPopover } from "./notifications-popover";

export function CommunityHeaderActions() {
  const t = useTranslations("CommunityApp.header");
  return (
    <>
      <Link
        href={routes.community.search}
        className="flex min-h-11 min-w-11 items-center justify-center gap-2.5 rounded-md text-body-sm text-ink-muted transition-colors hover:text-ink sm:min-w-64 sm:justify-start sm:border sm:border-line-strong sm:bg-surface sm:px-3.5 sm:hover:border-primary"
      >
        <Search aria-hidden="true" className="size-5 max-sm:text-ink" />
        <span className="max-sm:sr-only">{t("search")}</span>
      </Link>
      <NotificationsPopover />
    </>
  );
}
