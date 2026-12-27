import { Container } from "@/components/shared/container";
import { Verse, type VerseName } from "@/components/shared/verse";

/** Why a division exists, in one large paragraph, with the verse behind it. */
export function PurposeStatement({ text, verse }: { text: string; verse: VerseName }) {
  return (
    <section>
      <Container className="grid gap-10 py-20 sm:py-28 lg:grid-cols-[1.7fr_1fr] lg:gap-20">
        <p className="text-heading-1 font-normal tracking-tight">{text}</p>
        <Verse name={verse} textClassName="text-forest" referenceClassName="text-ink-muted" className="self-end" />
      </Container>
    </section>
  );
}
