import type contactMessages from "@/messages/en/contact.json";

export const contactFields = ["name", "email", "subject", "message"] as const;

export type ContactField = (typeof contactFields)[number];
export type ContactValues = Record<ContactField, string>;
export type ContactErrorKey = keyof (typeof contactMessages)["form"]["errors"];

/** Returns the message key of the first problem in each field that has one. */
export function validateContact(values: ContactValues): Partial<Record<ContactField, ContactErrorKey>> {
  const errors: Partial<Record<ContactField, ContactErrorKey>> = {};
  const email = values.email.trim();
  const message = values.message.trim();

  if (!values.name.trim()) errors.name = "nameRequired";
  if (!email) errors.email = "emailRequired";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = "emailInvalid";
  if (!values.subject.trim()) errors.subject = "subjectRequired";
  if (!message) errors.message = "messageRequired";
  else if (Array.from(message).length < 10) errors.message = "messageShort";
  return errors;
}
