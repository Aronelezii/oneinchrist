import { Container } from "@/components/shared/container";
import { Eyebrow } from "@/components/shared/eyebrow";
import { cn } from "@/lib/utils";

/** Canvas background and heading for signed-in pages. */
export function AccountPage({
  eyebrow,
  title,
  description,
  actions,
  children,
}: {
  eyebrow?: string;
  title?: React.ReactNode;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-[70vh] bg-canvas">
      <Container className="py-10 sm:py-14">
        {(title || eyebrow) && (
          <div className="mb-8 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
            <div>
              {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
              {title && <h1 className="mt-3 text-3xl font-extrabold text-navy sm:text-4xl">{title}</h1>}
              {description && <p className="mt-3 max-w-2xl text-[1.05rem] leading-7 text-slate">{description}</p>}
            </div>
            {actions}
          </div>
        )}
        {children}
      </Container>
    </div>
  );
}

/** White panel used across the dashboard and settings. */
export function Panel({
  title,
  description,
  children,
  className,
  headingLevel = 2,
  id,
}: {
  title?: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  headingLevel?: 1 | 2 | 3;
  id?: string;
}) {
  const Heading = `h${headingLevel}` as const;
  return (
    <section id={id} className={cn("rounded-2xl border border-line bg-white p-6 shadow-soft sm:p-8", className)}>
      {title && <Heading className="font-heading text-xl font-bold text-navy">{title}</Heading>}
      {description && <p className="mt-1.5 leading-7 text-slate">{description}</p>}
      {children && <div className={cn((title || description) && "mt-6")}>{children}</div>}
    </section>
  );
}

/** Loading placeholder shown while session-dependent content streams in. */
export function PanelSkeleton({ rows = 3, className }: { rows?: number; className?: string }) {
  return (
    <div aria-hidden="true" className={cn("rounded-2xl border border-line bg-white p-6 sm:p-8", className)}>
      <div className="h-5 w-40 animate-pulse rounded-full bg-line motion-reduce:animate-none" />
      <div className="mt-6 space-y-4">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="h-11 animate-pulse rounded-xl bg-canvas motion-reduce:animate-none" />
        ))}
      </div>
    </div>
  );
}
