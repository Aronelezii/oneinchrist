import Image from "next/image";
import { useTranslations } from "next-intl";
import { photos, type PhotoId } from "@/config/photos";
import { cn } from "@/lib/cn";

export type PhotoProps = {
  id: PhotoId;
  /** How wide the photo is on screen, so the browser fetches the right size. */
  sizes: string;
  /** Set the shape here, for example "aspect-3/2 rounded-lg". */
  className?: string;
  imageClassName?: string;
  /** For the main photo at the top of a page: load it first. */
  eager?: boolean;
  /** True when the text beside the photo already says what it shows. */
  decorative?: boolean;
};

/** A photo from config/photos.ts, cropped to fill its frame. */
export function Photo({ id, sizes, className, imageClassName, eager = false, decorative = false }: PhotoProps) {
  const t = useTranslations("Photos");
  const { src, position } = photos[id];
  return (
    <div className={cn("relative overflow-hidden bg-surface-muted", className)}>
      <Image
        src={src}
        alt={decorative ? "" : t(id)}
        fill
        sizes={sizes}
        preload={eager}
        fetchPriority={eager ? "high" : undefined}
        style={{ objectPosition: position }}
        className={cn("object-cover", imageClassName)}
      />
    </div>
  );
}
