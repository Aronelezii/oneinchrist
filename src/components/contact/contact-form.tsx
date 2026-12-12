"use client";

import { AlertCircle, CircleAlert, Info } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  contactLimits,
  inquiryTopics,
  validateContact,
  type ContactErrors,
  type ContactValues,
} from "@/lib/contact";
import { cn } from "@/lib/utils";

const initialValues: ContactValues = {
  name: "",
  email: "",
  topic: "",
  organization: "",
  message: "",
  consent: false,
};

const fieldOrder: (keyof ContactValues)[] = ["name", "email", "topic", "organization", "message", "consent"];

/**
 * Contact form with client-side validation.
 *
 * No submission backend exists yet, so a valid form shows an explicit
 * "not sent" state. To go live, send `values` to a real endpoint in
 * `handleSubmit` and replace the not-sent state with a confirmation.
 */
export function ContactForm() {
  const t = useTranslations("Contact");
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const [values, setValues] = useState<ContactValues>(initialValues);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [validPreview, setValidPreview] = useState(false);

  const id = (field: keyof ContactValues) => `${uid}-${field}`;
  const errorId = (field: keyof ContactValues) => `${uid}-${field}-error`;

  function update<K extends keyof ContactValues>(field: K, value: ContactValues[K]) {
    const next = { ...values, [field]: value };
    setValues(next);
    setValidPreview(false);
    if (submitted) setErrors(validateContact(next));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    const nextErrors = validateContact(values);
    setErrors(nextErrors);

    const firstInvalid = fieldOrder.find((f) => nextErrors[f]);
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`#${CSS.escape(id(firstInvalid))}`)?.focus();
      return;
    }

    // No form service is connected yet: do not pretend the message was sent.
    setValidPreview(true);
    requestAnimationFrame(() => resultRef.current?.focus());
  }

  function reset() {
    setValues(initialValues);
    setErrors({});
    setSubmitted(false);
    setValidPreview(false);
  }

  const errorText = (field: keyof ContactValues) => {
    const key = errors[field];
    if (!key) return null;
    return (
      <p id={errorId(field)} className="mt-2 flex items-center gap-1.5 text-sm font-medium text-destructive">
        <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
        {t(`form.errors.${key}`, { min: contactLimits.messageMin, max: contactLimits.messageMax })}
      </p>
    );
  };

  const fieldProps = (field: keyof ContactValues) => ({
    id: id(field),
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? errorId(field) : undefined,
  });

  const inputClass = "h-12 rounded-xl border-input bg-white px-4 text-base shadow-none";
  const labelClass = "font-heading text-sm font-semibold text-navy";
  const hasErrors = submitted && Object.keys(errors).length > 0;

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-6">
      <div role="note" className="flex gap-3 rounded-2xl border border-gold/50 bg-gold-soft/45 p-4 text-sm leading-6 text-ink/80">
        <Info aria-hidden="true" className="mt-0.5 size-4.5 shrink-0 text-[#9a7a33]" />
        {t("form.previewBanner")}
      </div>

      {hasErrors && (
        <p role="alert" className="flex items-center gap-2 rounded-xl bg-destructive/8 px-4 py-3 text-sm font-semibold text-destructive">
          <AlertCircle aria-hidden="true" className="size-4.5" />
          {t("form.errorsSummary")}
        </p>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <Label htmlFor={id("name")} className={labelClass}>
            {t("form.name")} <span className="text-destructive" aria-hidden="true">*</span>
          </Label>
          <Input
            {...fieldProps("name")}
            name="name"
            autoComplete="name"
            required
            maxLength={contactLimits.nameMax}
            placeholder={t("form.namePlaceholder")}
            value={values.name}
            onChange={(e) => update("name", e.target.value)}
            className={cn("mt-2", inputClass)}
          />
          {errorText("name")}
        </div>
        <div>
          <Label htmlFor={id("email")} className={labelClass}>
            {t("form.email")} <span className="text-destructive" aria-hidden="true">*</span>
          </Label>
          <Input
            {...fieldProps("email")}
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            required
            placeholder={t("form.emailPlaceholder")}
            value={values.email}
            onChange={(e) => update("email", e.target.value)}
            className={cn("mt-2", inputClass)}
          />
          {errorText("email")}
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <Label htmlFor={id("topic")} className={labelClass}>
            {t("form.topic")} <span className="text-destructive" aria-hidden="true">*</span>
          </Label>
          <select
            {...fieldProps("topic")}
            name="topic"
            required
            value={values.topic}
            onChange={(e) => update("topic", e.target.value as ContactValues["topic"])}
            className={cn(
              "mt-2 w-full appearance-none border bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%2364748B%22 stroke-width=%222%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:1.1rem] bg-[right_1rem_center] bg-no-repeat pr-10 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive",
              inputClass,
              !values.topic && "text-slate",
            )}
          >
            <option value="" disabled>
              {t("form.topicPlaceholder")}
            </option>
            {inquiryTopics.map((topic) => (
              <option key={topic} value={topic} className="text-ink">
                {t(`topics.${topic}.title`)}
              </option>
            ))}
          </select>
          {errorText("topic")}
        </div>
        <div>
          <Label htmlFor={id("organization")} className={labelClass}>
            {t("form.organization")}{" "}
            <span className="font-normal text-slate">({t("form.organizationOptional")})</span>
          </Label>
          <Input
            {...fieldProps("organization")}
            name="organization"
            autoComplete="organization"
            placeholder={t("form.organizationPlaceholder")}
            value={values.organization}
            onChange={(e) => update("organization", e.target.value)}
            className={cn("mt-2", inputClass)}
          />
        </div>
      </div>

      <div>
        <Label htmlFor={id("message")} className={labelClass}>
          {t("form.message")} <span className="text-destructive" aria-hidden="true">*</span>
        </Label>
        <Textarea
          {...fieldProps("message")}
          aria-describedby={cn(`${uid}-message-hint`, errors.message && errorId("message"))}
          name="message"
          required
          rows={6}
          maxLength={contactLimits.messageMax}
          placeholder={t("form.messagePlaceholder")}
          value={values.message}
          onChange={(e) => update("message", e.target.value)}
          className="mt-2 min-h-40 rounded-xl border-input bg-white px-4 py-3 text-base shadow-none"
        />
        <p id={`${uid}-message-hint`} className="mt-2 flex justify-between text-xs text-slate">
          <span>{t("form.messageHint", { min: contactLimits.messageMin })}</span>
          <span aria-hidden="true" className="tabular-nums">
            {values.message.trim().length} / {contactLimits.messageMax}
          </span>
        </p>
        {errorText("message")}
      </div>

      <div>
        <label htmlFor={id("consent")} className="flex cursor-pointer items-start gap-3 text-[0.95rem] leading-6 text-ink/80">
          <input
            {...fieldProps("consent")}
            type="checkbox"
            name="consent"
            checked={values.consent}
            onChange={(e) => update("consent", e.target.checked)}
            className="mt-0.5 size-5 shrink-0 cursor-pointer rounded border-input accent-navy"
          />
          {t("form.consent")}
        </label>
        {errorText("consent")}
      </div>

      <Button type="submit" size="lg" className="w-full sm:w-auto">
        {t("form.submit")}
      </Button>

      <div ref={resultRef} tabIndex={-1} aria-live="polite" className="outline-none">
        {validPreview && (
          <div className="rounded-2xl border border-navy/15 bg-canvas p-6">
            <p className="font-heading text-lg font-bold text-navy">{t("form.notSent.title")}</p>
            <p className="mt-2 leading-7 text-ink/75">{t("form.notSent.body")}</p>
            <Button type="button" variant="outline" size="sm" className="mt-4" onClick={reset}>
              {t("form.notSent.reset")}
            </Button>
          </div>
        )}
      </div>
    </form>
  );
}
