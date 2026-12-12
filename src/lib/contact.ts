export const inquiryTopics = ["general", "church", "ministry", "support", "other"] as const;
export type InquiryTopic = (typeof inquiryTopics)[number];

export const contactLimits = { messageMin: 20, messageMax: 2000, nameMax: 120 } as const;

export type ContactValues = {
  name: string;
  email: string;
  topic: InquiryTopic | "";
  organization: string;
  message: string;
  consent: boolean;
};

export type ContactErrorKey =
  | "nameRequired"
  | "emailRequired"
  | "emailInvalid"
  | "topicRequired"
  | "messageTooShort"
  | "messageTooLong"
  | "consentRequired";

export type ContactErrors = Partial<Record<keyof ContactValues, ContactErrorKey>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Pure validation, shared by the client form and any future server handler. */
export function validateContact(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  const message = values.message.trim();

  if (!values.name.trim()) errors.name = "nameRequired";
  if (!values.email.trim()) errors.email = "emailRequired";
  else if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = "emailInvalid";
  if (!values.topic) errors.topic = "topicRequired";
  if (message.length < contactLimits.messageMin) errors.message = "messageTooShort";
  else if (message.length > contactLimits.messageMax) errors.message = "messageTooLong";
  if (!values.consent) errors.consent = "consentRequired";

  return errors;
}
