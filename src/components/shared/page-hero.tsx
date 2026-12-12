import type { PhotoId } from "@/lib/images";
import { Container } from "./container";
import { Eyebrow } from "./eyebrow";
import { Photo } from "./photo";

type PageHeroProps = {
  eyebrow: string;
  title: string;
  description: string;
  photo?: PhotoId;
  children?: React.ReactNode;
};

/** Editorial header used by all inner pages. */
export function PageHero({ eyebrow, title, description, photo, children }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden bg-navy-deep text-white">
      {photo && (
        <>
          <Photo
            id={photo}
            decorative
            priority
            sizes="100vw"
            className="absolute inset-0 bg-navy-deep"
            imageClassName="opacity-35"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-navy-deep via-navy-deep/85 to-navy-deep/40"
          />
        </>
      )}
      <div aria-hidden="true" className="absolute inset-0 bg-grain opacity-50" />
      <Container className="relative py-20 sm:py-24 lg:py-32">
        <div className="max-w-3xl">
          <Eyebrow tone="light">{eyebrow}</Eyebrow>
          <h1 className="mt-5 text-4xl leading-[1.05] font-extrabold sm:text-5xl lg:text-[4rem]">
            {title}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-white/75 sm:text-xl sm:leading-9">
            {description}
          </p>
          {children && <div className="mt-9">{children}</div>}
        </div>
      </Container>
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
    </section>
  );
}
