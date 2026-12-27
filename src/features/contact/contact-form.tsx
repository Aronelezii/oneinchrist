"use client";

import { Info } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type contactMessages from "@/messages/en/contact.json";
import { contactFields, validateContact, type ContactField, type ContactValues } from "./validate";

export type ContactFormProps = {
  /** The Contact.form messages, passed from the server. */
  text: (typeof contactMessages)["form"];
};

const empty: ContactValues = { name: "", email: "", subject: "", message: "" };

/**
 * DEMO ONLY. Checks the fields and then says plainly that nothing was sent.
 * When there is a backend, replace the "done" step with a server action.
 */
export function ContactForm({ text }: ContactFormProps) {
  const [values, setValues] = useState(empty);
  const [submitted, setSubmitted] = useState(false);
  const [done, setDone] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const doneTitle = useRef<HTMLHeadingElement>(null);

  // Errors appear after the first attempt, then clear as each field is fixed.
  const errors = submitted ? validateContact(values) : {};

  useEffect(() => {
    if (done) doneTitle.current?.focus();
  }, [done]);

  function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    const found = validateContact(values);
    const first = contactFields.find((field) => found[field]);
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    else setDone(true);
  }

  function control(field: ContactField) {
    return {
      name: field,
      value: values[field],
      required: true,
      onChange: (event: { target: { value: string } }) => setValues((current) => ({ ...current, [field]: event.target.value })),
    };
  }

  function errorFor(field: ContactField) {
    const key = errors[field];
    return key && text.errors[key];
  }

  if (done) {
    return (
      <div>
        <h2 ref={doneTitle} tabIndex={-1} className="text-heading-2 outline-none">
          {text.done.title}
        </h2>
        <p className="mt-3 text-ink-muted">{text.done.body}</p>
        <Button variant="outline" className="mt-6" onClick={() => setDone(false)}>
          {text.done.action}
        </Button>
      </div>
    );
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className="grid gap-5">
      <h2 className="text-heading-2">{text.title}</h2>
      <p className="flex gap-3 rounded-md bg-warning-soft px-4 py-3 text-body-sm text-warning">
        <Info aria-hidden="true" className="mt-0.5 size-4.5 shrink-0" />
        {text.notice}
      </p>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={text.name} error={errorFor("name")} className="content-start">
          <Input autoComplete="name" {...control("name")} />
        </Field>
        <Field label={text.email} error={errorFor("email")} className="content-start">
          <Input type="email" autoComplete="email" {...control("email")} />
        </Field>
      </div>
      <Field label={text.subject} error={errorFor("subject")}>
        <Input {...control("subject")} />
      </Field>
      <Field label={text.message} error={errorFor("message")}>
        <Textarea rows={7} {...control("message")} />
      </Field>
      <Button type="submit" size="lg" className="justify-self-start">
        {text.submit}
      </Button>
    </form>
  );
}
