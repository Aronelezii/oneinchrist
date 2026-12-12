import Image from "next/image";
import { useTranslations } from "next-intl";
import { photos, type PhotoId } from "@/lib/images";
import { cn } from "@/lib/utils";

type PhotoProps = {
  id: PhotoId;
  /** Responsive sizes hint for next/image. */
  sizes: string;
  priority?: boolean;
  className?: string;
  imageClassName?: string;
  /** Set when the photo is purely atmospheric (empty alt). */
  decorative?: boolean;
};

/** A cropped, optimized photo that fills its (relatively positioned) frame. */
export function Photo({
  id,
  sizes,
  priority,
  className,
  imageClassName,
  decorative = false,
}: PhotoProps) {
  const t = useTranslations("Images");
  const photo = photos[id];

  return (
    <div className={cn("relative overflow-hidden bg-navy/10", className)}>
      <Image
        src={photo.src}
        alt={decorative ? "" : t(id)}
        fill
        sizes={sizes}
        priority={priority}
        className={cn("object-cover", imageClassName)}
        style={photo.position ? { objectPosition: photo.position } : undefined}
      />
    </div>
  );
}
