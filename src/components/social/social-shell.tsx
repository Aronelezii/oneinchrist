import { Suspense } from "react";
import { getUnreadCount } from "@/lib/social/queries";
import { getViewer } from "@/lib/social/viewer";
import { DiscoverySidebar, DiscoverySidebarSkeleton } from "./discovery-sidebar";
import { SocialBottomNav, SocialSideNav, SocialSideNavStatic, type NavViewer } from "./social-nav";

async function loadNavViewer(): Promise<NavViewer> {
  const viewer = await getViewer();
  if (!viewer) return null;
  return { username: viewer.username, isStaff: viewer.isStaff, unread: await getUnreadCount() };
}

async function SideNav() {
  const viewer = await loadNavViewer();
  return (
    <Suspense fallback={<SocialSideNavStatic viewer={viewer} />}>
      <SocialSideNav viewer={viewer} />
    </Suspense>
  );
}

async function BottomNav() {
  return <SocialBottomNav viewer={await loadNavViewer()} />;
}

/**
 * Layout of the social area: navigation on the left (a bottom bar on
 * phones), the page in the middle and discovery on the right (wide screens).
 */
export function SocialShell({ children, discovery = true }: { children: React.ReactNode; discovery?: boolean }) {
  return (
    <div className="min-h-[70vh] bg-canvas">
      <div
        className={
          discovery
            ? "mx-auto max-w-7xl gap-8 px-4 py-6 sm:px-6 sm:py-8 lg:grid lg:grid-cols-[14.5rem_minmax(0,1fr)] xl:grid-cols-[14.5rem_minmax(0,1fr)_19rem]"
            : "mx-auto max-w-7xl gap-8 px-4 py-6 sm:px-6 sm:py-8 lg:grid lg:grid-cols-[14.5rem_minmax(0,1fr)]"
        }
      >
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <Suspense fallback={<SocialSideNavStatic viewer={null} />}>
              <SideNav />
            </Suspense>
          </div>
        </aside>
        <div className="min-w-0">{children}</div>
        {discovery && (
          <aside className="hidden xl:block">
            <div className="sticky top-24 space-y-5">
              <Suspense fallback={<DiscoverySidebarSkeleton />}>
                <DiscoverySidebar />
              </Suspense>
            </div>
          </aside>
        )}
      </div>
      <Suspense fallback={null}>
        <BottomNav />
      </Suspense>
    </div>
  );
}
