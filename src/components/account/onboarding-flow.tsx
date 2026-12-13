"use client";

import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Church,
  HandHeart,
  Megaphone,
  PlaySquare,
  Sprout,
  UsersRound,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useActionState, useEffect, useRef, useState } from "react";
import { FormError } from "@/components/auth/form-error";
import { FormField, inputClass } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { mergeErrors, useClientValidation } from "@/components/forms/use-client-validation";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "@/i18n/navigation";
import {
  completeOnboardingAction,
  saveInterestsAction,
  saveOnboardingProfileAction,
  type OnboardingField,
} from "@/lib/account/actions";
import { idleState, type FormState } from "@/lib/auth/form-state";
import { routes } from "@/lib/site";
import { bioLimit, interestOptions, onboardingProfileSchema } from "@/lib/validation/profile";
import { cn } from "@/lib/utils";
import { AvatarUploader } from "./avatar-uploader";
import { UsernameInput } from "./username-input";

const interestIcons = {
  bible_study: BookOpen,
  prayer: HandHeart,
  community: UsersRound,
  discipleship: Sprout,
  evangelism: Megaphone,
  videos: PlaySquare,
  church_ministry: Church,
} as const;

type Initial = {
  fullName: string;
  username: string | null;
  bio: string | null;
  avatarUrl: string | null;
  interests: string[];
};

export function OnboardingFlow({ initial }: { initial: Initial }) {
  const t = useTranslations("Account.onboarding");
  const [step, setStep] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const labels = t.raw("steps") as string[];

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  const firstName = initial.fullName.split(/\s+/)[0] ?? initial.fullName;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-8">
        <p className="text-sm font-semibold text-slate">
          {t("progress", { current: step + 1, total: labels.length })}
        </p>
        <ol className="mt-3 grid grid-cols-4 gap-2" aria-label={t("progress", { current: step + 1, total: labels.length })}>
          {labels.map((label, i) => (
            <li key={label} aria-current={i === step ? "step" : undefined}>
              <span className={cn("block h-1.5 rounded-full transition-colors", i <= step ? "bg-navy" : "bg-line")} />
              <span className={cn("mt-2 hidden text-xs font-semibold sm:block", i === step ? "text-navy" : "text-slate")}>
                {label}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="rounded-2xl border border-line bg-white p-6 shadow-soft sm:p-10">
        {step === 0 && (
          <section>
            <h1 ref={headingRef} tabIndex={-1} className="text-3xl font-extrabold text-navy focus:outline-none">
              {t("welcome.title", { name: firstName })}
            </h1>
            <p className="mt-4 text-lg leading-8 text-ink/80">{t("welcome.body")}</p>
            <ul className="mt-7 space-y-3">
              {(t.raw("welcome.points") as string[]).map((point) => (
                <li key={point} className="flex items-start gap-3 text-ink">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-gold/20 text-[#8a6a22]">
                    <Check aria-hidden="true" className="size-3.5" strokeWidth={3} />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
            <Button size="lg" className="mt-9" onClick={() => setStep(1)}>
              {t("welcome.cta")}
              <ArrowRight aria-hidden="true" />
            </Button>
          </section>
        )}

        {step === 1 && <ProfileStep initial={initial} headingRef={headingRef} onBack={() => setStep(0)} onDone={() => setStep(2)} />}
        {step === 2 && (
          <InterestsStep initial={initial.interests} headingRef={headingRef} onBack={() => setStep(1)} onDone={() => setStep(3)} />
        )}

        {step === 3 && (
          <section className="text-center">
            <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-success/12 text-success">
              <Check aria-hidden="true" className="size-8" strokeWidth={2.5} />
            </span>
            <h1 ref={headingRef} tabIndex={-1} className="mt-6 text-3xl font-extrabold text-navy focus:outline-none">
              {t("finish.title")}
            </h1>
            <p className="mx-auto mt-4 max-w-md text-lg leading-8 text-ink/80">{t("finish.body")}</p>
            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <form action={completeOnboardingAction}>
                <SubmitButton pendingLabel={t("finish.finishing")} className="w-full sm:w-auto">
                  {t("finish.cta")}
                  <ArrowRight aria-hidden="true" />
                </SubmitButton>
              </form>
              <Link href={routes.discoverJesus} className={cn(buttonVariants({ variant: "outline", size: "lg" }))}>
                {t("finish.secondary")}
              </Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function StepHeader({
  headingRef,
  title,
  body,
}: {
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  title: string;
  body: string;
}) {
  return (
    <>
      <h1 ref={headingRef} tabIndex={-1} className="text-3xl font-extrabold text-navy focus:outline-none">
        {title}
      </h1>
      <p className="mt-3 text-[1.05rem] leading-7 text-slate">{body}</p>
    </>
  );
}

function BackButton({ onBack }: { onBack: () => void }) {
  const t = useTranslations("Account.common");
  return (
    <Button type="button" variant="ghost" size="lg" onClick={onBack}>
      <ArrowLeft aria-hidden="true" />
      {t("back")}
    </Button>
  );
}

function ProfileStep({
  initial,
  headingRef,
  onBack,
  onDone,
}: {
  initial: Initial;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onBack: () => void;
  onDone: () => void;
}) {
  const t = useTranslations("Account");
  const [state, action] = useActionState(saveOnboardingProfileAction, idleState as FormState<OnboardingField>);
  const validation = useClientValidation<OnboardingField>(onboardingProfileSchema);
  const errors = mergeErrors(validation.errors, state.fieldErrors);
  const [bio, setBio] = useState(initial.bio ?? "");

  useEffect(() => {
    if (state.status === "success") onDone();
    // Run once per successful submission.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.submittedAt]);

  return (
    <section>
      <StepHeader headingRef={headingRef} title={t("onboarding.profile.title")} body={t("onboarding.profile.body")} />
      <div className="mt-8 border-b border-line pb-8">
        <p className="mb-4 font-heading text-sm font-semibold text-navy">{t("avatar.label")}</p>
        <AvatarUploader initialUrl={initial.avatarUrl} name={initial.fullName} />
      </div>
      <form action={action} onSubmit={validation.onSubmit} noValidate className="mt-8 space-y-6">
        <FormError error={state.formError} hasFieldErrors={validation.hasErrors} />
        <FormField label={t("profileForm.fullName")} error={errors.fullName} required>
          {(props) => (
            <Input
              {...props}
              name="fullName"
              autoComplete="name"
              maxLength={80}
              defaultValue={state.values?.fullName ?? initial.fullName}
              onChange={() => validation.clear("fullName")}
              className={inputClass}
            />
          )}
        </FormField>
        <FormField label={t("profileForm.username")} error={errors.username} required>
          {(props) => (
            <UsernameInput
              controlProps={props}
              defaultValue={state.values?.username ?? initial.username ?? ""}
              currentUsername={initial.username}
              onChange={() => validation.clear("username")}
            />
          )}
        </FormField>
        <FormField
          label={t("profileForm.bio")}
          error={errors.bio}
          optionalLabel={t("common.optional")}
          trailing={
            <span className="text-xs text-slate tabular-nums">
              {t("profileForm.bioCount", { count: bio.length, max: bioLimit })}
            </span>
          }
        >
          {(props) => (
            <Textarea
              {...props}
              name="bio"
              rows={3}
              maxLength={bioLimit}
              value={bio}
              placeholder={t("profileForm.bioPlaceholder")}
              onChange={(e) => setBio(e.target.value)}
              className="min-h-24 rounded-xl border-input bg-white px-4 py-3 text-base shadow-none md:text-base"
            />
          )}
        </FormField>
        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-between">
          <BackButton onBack={onBack} />
          <SubmitButton pendingLabel={t("common.saving")}>
            {t("onboarding.profile.continue")}
            <ArrowRight aria-hidden="true" />
          </SubmitButton>
        </div>
      </form>
    </section>
  );
}

function InterestsStep({
  initial,
  headingRef,
  onBack,
  onDone,
}: {
  initial: string[];
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onBack: () => void;
  onDone: () => void;
}) {
  const t = useTranslations("Account");
  const [state, action] = useActionState(saveInterestsAction, idleState);

  useEffect(() => {
    if (state.status === "success") onDone();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.submittedAt]);

  return (
    <section>
      <StepHeader headingRef={headingRef} title={t("onboarding.interests.title")} body={t("onboarding.interests.body")} />
      <form action={action} className="mt-8">
        <FormError error={state.formError} />
        <fieldset>
          <legend className="sr-only">{t("onboarding.interests.title")}</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {interestOptions.map((key) => {
              const Icon = interestIcons[key];
              return (
                <label
                  key={key}
                  className="flex cursor-pointer items-start gap-3.5 rounded-xl border border-line bg-white p-4 transition-colors hover:border-navy/30 has-[:checked]:border-navy has-[:checked]:bg-navy/[0.03] has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50"
                >
                  <input
                    type="checkbox"
                    name="interests"
                    value={key}
                    defaultChecked={initial.includes(key)}
                    className="peer sr-only"
                  />
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-canvas text-navy peer-checked:bg-navy peer-checked:text-white">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-heading font-semibold text-navy">
                      {t(`onboarding.interests.items.${key}.title`)}
                    </span>
                    <span className="mt-0.5 block text-sm leading-5 text-slate">
                      {t(`onboarding.interests.items.${key}.description`)}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="flex size-5 shrink-0 items-center justify-center rounded-md border border-line text-transparent peer-checked:border-navy peer-checked:bg-navy peer-checked:text-white"
                  >
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <BackButton onBack={onBack} />
          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <Button type="button" variant="ghost" size="lg" onClick={onDone}>
              {t("onboarding.interests.skip")}
            </Button>
            <SubmitButton pendingLabel={t("common.saving")}>
              {t("onboarding.interests.continue")}
              <ArrowRight aria-hidden="true" />
            </SubmitButton>
          </div>
        </div>
      </form>
    </section>
  );
}
