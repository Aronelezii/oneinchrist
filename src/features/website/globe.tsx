import { globeGrid } from "@/lib/globe";

const grid = globeGrid();

/** Line drawing of a globe in the text colour around it. Decorative. */
export function Globe({ className }: { className?: string }) {
  return (
    <svg viewBox="-101 -101 202 202" fill="none" stroke="currentColor" aria-hidden="true" className={className}>
      <circle r="100" vectorEffect="non-scaling-stroke" strokeWidth="1.25" />
      <path d={grid} vectorEffect="non-scaling-stroke" strokeWidth="1.25" />
    </svg>
  );
}
