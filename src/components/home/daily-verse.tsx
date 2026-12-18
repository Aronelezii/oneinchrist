import { DailyVerse } from "@/components/bible/daily-verse";
import { Container } from "@/components/shared/container";
import { Section } from "@/components/shared/section";

/** The verse of the day on the public home page. */
export function DailyVerseSection() {
  return (
    <Section tone="white" spacing="compact">
      <Container className="max-w-3xl">
        <DailyVerse />
      </Container>
    </Section>
  );
}
