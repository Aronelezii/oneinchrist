import type { Metadata } from "next";
import { useFormatter, useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { Heart, Inbox } from "lucide-react";
import { Container } from "@/components/shared/container";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardFooter, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { OverlayExamples } from "./overlay-examples";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("DesignSystem");
  return { title: t("title"), robots: { index: false } };
}

const swatches = [
  { name: "forest", className: "bg-forest" },
  { name: "green", className: "bg-green" },
  { name: "sage", className: "bg-sage" },
  { name: "sage-soft", className: "bg-sage-soft" },
  { name: "canvas", className: "bg-canvas" },
  { name: "surface", className: "bg-surface" },
  { name: "surface-muted", className: "bg-surface-muted" },
  { name: "ink", className: "bg-ink" },
  { name: "ink-muted", className: "bg-ink-muted" },
  { name: "success", className: "bg-success" },
  { name: "warning", className: "bg-warning" },
  { name: "danger", className: "bg-danger" },
];

const typeSamples = [
  { key: "display", className: "text-display" },
  { key: "heading1", className: "text-heading-1" },
  { key: "heading2", className: "text-heading-2" },
  { key: "heading3", className: "text-heading-3" },
  { key: "heading4", className: "text-heading-4" },
  { key: "bodyLg", className: "text-body-lg" },
  { key: "body", className: "text-body" },
  { key: "bodySm", className: "text-body-sm" },
  { key: "caption", className: "text-caption" },
] as const;

/** A fixed date, so the page can be prerendered. */
const sampleDate = new Date("2026-04-05T09:30:00Z");

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t py-10 sm:py-12">
      <h2 className="mb-6 text-heading-2">{title}</h2>
      {children}
    </section>
  );
}

/** Every component in one place, for building and reviewing. Not linked from search. */
export default function DesignSystemPage() {
  const t = useTranslations("DesignSystem");
  const tCommon = useTranslations("Common");
  const tScripture = useTranslations("Scripture");
  const format = useFormatter();

  return (
    <Container width="content" className="py-12 sm:py-16">
      <PageHeader title={t("title")} description={t("description")} className="mb-10" />

      <Section title={t("sections.colors")}>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {swatches.map(({ name, className }) => (
            <li key={name}>
              <div className={`h-16 rounded-md border ${className}`} />
              <code className="mt-1.5 block text-caption text-ink-muted">{name}</code>
            </li>
          ))}
        </ul>
      </Section>

      <Section title={t("sections.type")}>
        <div className="grid gap-4">
          {typeSamples.map(({ key, className }) => (
            <p key={key} className={className}>
              {t(`type.${key}`)}
            </p>
          ))}
          <p className="font-scripture text-heading-2 font-normal tracking-normal">{tScripture("unity.text")}</p>
        </div>
      </Section>

      <Section title={t("sections.buttons")}>
        <div className="flex flex-wrap items-center gap-3">
          <Button>{t("buttons.primary")}</Button>
          <Button variant="secondary">{t("buttons.secondary")}</Button>
          <Button variant="outline">{t("buttons.outline")}</Button>
          <Button variant="ghost">{t("buttons.ghost")}</Button>
          <Button variant="danger">{t("buttons.danger")}</Button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button size="sm">{t("buttons.small")}</Button>
          <Button size="lg">{t("buttons.large")}</Button>
          <Button disabled>{t("buttons.disabled")}</Button>
          <Button loading>{t("buttons.loading")}</Button>
          <IconButton label={t("buttons.favorite")} variant="outline">
            <Heart aria-hidden="true" />
          </IconButton>
        </div>
      </Section>

      <Section title={t("sections.forms")}>
        <div className="grid items-start gap-6 md:grid-cols-2">
          <Field label={t("forms.name")} hint={t("forms.nameHint")}>
            <Input autoComplete="off" />
          </Field>
          <Field label={t("forms.email")} error={t("forms.emailError")}>
            <Input type="email" autoComplete="off" />
          </Field>
          <Field label={t("forms.message")}>
            <Textarea />
          </Field>
          <Field label={t("forms.locked")} disabled>
            <Input />
          </Field>
        </div>
      </Section>

      <Section title={t("sections.display")}>
        <div className="grid items-start gap-5 md:grid-cols-3">
          {(["outlined", "raised", "muted"] as const).map((variant) => (
            <Card key={variant} variant={variant}>
              <CardTitle>{t("display.cardTitle")}</CardTitle>
              <p className="mt-1 text-ink-muted">{t("display.cardBody")}</p>
              <CardFooter>
                <Button size="sm" variant="outline">
                  {t("display.cardAction")}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Badge>{t("display.neutral")}</Badge>
          <Badge tone="brand">{t("display.brand")}</Badge>
          <Badge tone="success">{t("display.success")}</Badge>
          <Badge tone="warning">{t("display.warning")}</Badge>
          <Badge tone="danger">{t("display.danger")}</Badge>
          <Separator orientation="vertical" className="mx-2" />
          <Avatar name={t("display.personOne")} size="sm" />
          <Avatar name={t("display.personTwo")} />
          <Avatar name={t("display.personOne")} size="lg" />
        </div>
      </Section>

      <Section title={t("sections.overlays")}>
        <OverlayExamples
          text={{
            menu: t("overlays.menu"),
            menuLabel: t("overlays.menuLabel"),
            edit: t("overlays.edit"),
            copy: t("overlays.copy"),
            remove: t("overlays.remove"),
            dialog: t("overlays.dialog"),
            dialogTitle: t("overlays.dialogTitle"),
            dialogBody: t("overlays.dialogBody"),
            dialogConfirm: t("overlays.dialogConfirm"),
            tooltip: t("overlays.tooltip"),
            favorite: t("buttons.favorite"),
            close: tCommon("close"),
          }}
        />
      </Section>

      <Section title={t("sections.tabs")}>
        <Tabs defaultValue="first">
          <TabsList aria-label={t("tabs.label")}>
            <TabsTrigger value="first">{t("tabs.first")}</TabsTrigger>
            <TabsTrigger value="second">{t("tabs.second")}</TabsTrigger>
            <TabsTrigger value="third" disabled>
              {t("tabs.third")}
            </TabsTrigger>
          </TabsList>
          <TabsContent value="first">{t("tabs.firstBody")}</TabsContent>
          <TabsContent value="second">{t("tabs.secondBody")}</TabsContent>
          <TabsContent value="third">{t("tabs.thirdBody")}</TabsContent>
        </Tabs>
      </Section>

      <Section title={t("sections.states")}>
        <div className="grid items-start gap-5 md:grid-cols-2">
          <EmptyState
            headingLevel="h3"
            icon={Inbox}
            title={t("states.emptyTitle")}
            description={t("states.emptyBody")}
            action={<Button>{t("states.emptyAction")}</Button>}
          />
          <ErrorState
            headingLevel="h3"
            title={t("states.errorTitle")}
            description={t("states.errorBody")}
            action={<Button variant="outline">{t("states.errorAction")}</Button>}
          />
          <LoadingState label={tCommon("loading")} />
          <LoadingState label={tCommon("loading")}>
            <div className="grid gap-3">
              <Skeleton className="h-6 w-1/2" />
              <Skeleton />
              <Skeleton className="w-4/5" />
            </div>
          </LoadingState>
        </div>
      </Section>

      <Section title={t("sections.formats")}>
        <ul className="grid gap-2">
          <li>{format.dateTime(sampleDate, "long")}</li>
          <li>{format.dateTime(sampleDate, "short")}</li>
          <li>{format.number(1234567)}</li>
          <li>{format.number(1234567, "compact")}</li>
        </ul>
      </Section>
    </Container>
  );
}
