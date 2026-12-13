import { Container } from "@/components/shared/container";
import { Photo } from "@/components/shared/photo";
import { Section } from "@/components/shared/section";
import type { PhotoId } from "@/lib/images";

/** Two-column introduction: heading and paragraphs beside a photo. */
export function IntroSplit({
  title,
  paragraphs,
  photo,
  children,
}: {
  title: string;
  paragraphs: string[];
  photo: PhotoId;
  children?: React.ReactNode;
}) {
  return (
    <Section tone="white">
      <Container className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
        <div className="lg:col-span-6">
          {children}
          <h2 className="text-3xl leading-tight font-extrabold text-navy sm:text-4xl">{title}</h2>
          <div className="mt-6 space-y-5 text-lg leading-8 text-ink/80">
            {paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
        <Photo
          id={photo}
          sizes="(min-width: 1024px) 45vw, 92vw"
          className="aspect-[4/3] rounded-2xl shadow-lift lg:col-span-6"
        />
      </Container>
    </Section>
  );
}
