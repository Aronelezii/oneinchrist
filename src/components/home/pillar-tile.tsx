import { ArrowUpRight } from "lucide-react";
import type { ComponentProps } from "react";
import { Photo } from "@/components/shared/photo";
import { Link } from "@/i18n/navigation";
import type { PhotoId } from "@/lib/images";

type PillarTileProps = {
  href: ComponentProps<typeof Link>["href"];
  photo: PhotoId;
  name: string;
  title: string;
  description: string;
};

/** A large photo that links to the page for one of the four pillars. */
export function PillarTile({ href, photo, name, title, description }: PillarTileProps) {
  return (
    <Link
      href={href}
      className="group relative isolate flex h-full min-h-[24rem] flex-col justify-end overflow-hidden rounded-2xl bg-navy-deep p-6 text-white sm:min-h-[28rem] sm:p-7 lg:min-h-[32rem]"
    >
      <Photo
        id={photo}
        decorative
        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
        className="absolute inset-x-0 top-0 -z-10 h-[62%] bg-navy-deep"
        imageClassName="transition-transform duration-700 ease-out group-hover:scale-105"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-[62.5%] bg-gradient-to-t from-navy-deep to-transparent to-45%"
      />
      <h3 className="flex items-center justify-between text-3xl font-extrabold">
        {name}
        <ArrowUpRight
          aria-hidden="true"
          className="size-6 text-gold transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        />
      </h3>
      <p className="mt-2 font-heading text-base font-semibold text-gold">{title}</p>
      <p className="mt-3 text-[0.95rem] leading-6 text-white/80 lg:min-h-24">{description}</p>
    </Link>
  );
}
