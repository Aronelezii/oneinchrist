import { Suspense } from "react";
import { BibleNav, BibleNavView } from "@/components/bible/bible-nav";

/** Bible pages other than the reader: section navigation beside the page. */
export default function BibleLibraryLayout({ children }: LayoutProps<"/[locale]/bible">) {
  return (
    <div className="min-h-[70vh] bg-canvas">
      <div className="mx-auto max-w-7xl gap-10 px-4 py-6 sm:px-6 sm:py-10 lg:grid lg:grid-cols-[14.5rem_minmax(0,1fr)]">
        <aside className="mb-6 lg:mb-0">
          <div className="lg:sticky lg:top-24">
            <Suspense fallback={<BibleNavView pathname="" />}>
              <BibleNav />
            </Suspense>
          </div>
        </aside>
        <div className="min-w-0 max-w-4xl">{children}</div>
      </div>
    </div>
  );
}
