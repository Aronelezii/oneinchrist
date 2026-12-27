import { cn } from "@/lib/cn";

/** Four separate parts that make one circle; the space they share is a cross. */
const parts = {
  topStart: "M21 2.21V15H3.93A22 22 0 0 1 21 2.21Z",
  topEnd: "M27 2.21A22 22 0 0 1 44.07 15H27Z",
  bottomEnd: "M45.79 21A22 22 0 0 1 27 45.79V21Z",
  bottomStart: "M21 45.79A22 22 0 0 1 2.21 21H21Z",
};

/** The symbol in one colour, taken from the text colour around it. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true" className={cn("size-9 shrink-0", className)}>
      {Object.entries(parts).map(([name, d]) => (
        <path key={name} d={d} />
      ))}
    </svg>
  );
}

/** Large version in the brand colours. The four parts come together once on load. */
export function LogoIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="-3 -3 54 54" aria-hidden="true" className={className}>
      <path d={parts.topStart} className="animate-gather fill-sage [--from-x:-3px] [--from-y:-3px]" />
      <path d={parts.topEnd} className="animate-gather fill-green [--from-x:3px] [--from-y:-3px]" />
      <path d={parts.bottomEnd} className="animate-gather fill-sage [--from-x:3px] [--from-y:3px]" />
      <path d={parts.bottomStart} className="animate-gather fill-forest [--from-x:-3px] [--from-y:3px]" />
    </svg>
  );
}
