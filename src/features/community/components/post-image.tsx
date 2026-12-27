import Image from "next/image";
import { Photo } from "@/components/shared/photo";
import { cn } from "@/lib/cn";
import type { PostImage as PostImageSource } from "../types/community";

/** A demo photo, or one the visitor picked, which is shown straight from their device. */
export function PostImage({ image, className }: { image: PostImageSource; className?: string }) {
  if ("photo" in image) return <Photo id={image.photo} sizes="(min-width: 48rem) 41rem, 100vw" className={className} />;
  return (
    <div className={cn("relative overflow-hidden bg-surface-muted", className)}>
      <Image src={image.url} alt={image.alt} fill unoptimized className="object-cover" />
    </div>
  );
}
