import { Photo } from "@/components/shared/photo";
import type { PhotoId } from "@/config/photos";
import { cn } from "@/lib/cn";

/** Grid cell and starting offset of each part, matching the logo. */
const parts: { id: PhotoId; className: string }[] = [
  { id: "worship", className: "col-start-1 row-start-1 [--from-x:-1.5rem] [--from-y:-1.5rem]" },
  { id: "friends", className: "col-start-3 row-start-1 [--from-x:1.5rem] [--from-y:-1.5rem]" },
  { id: "reader", className: "col-start-1 row-start-3 [--from-x:-1.5rem] [--from-y:1.5rem]" },
  { id: "singing", className: "col-start-3 row-start-3 [--from-x:1.5rem] [--from-y:1.5rem]" },
];

/**
 * The One in Christ symbol made of photographs: four groups of people form one
 * circle, and the space they share is a cross. Proportions come from the logo.
 */
export function SymbolPhotos({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "grid aspect-square grid-cols-[19fr_4fr_19fr] grid-rows-[13.5fr_4fr_24.5fr] overflow-hidden rounded-full",
        className,
      )}
    >
      {parts.map(({ id, className: position }) => (
        <Photo key={id} id={id} eager sizes="(min-width: 64rem) 20rem, 45vw" className={cn("min-h-0 animate-gather", position)} />
      ))}
    </div>
  );
}
