"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";

import { CHAT_LIMITS, type ChatCopy } from "@/content/chat-copy";
import type { Lang } from "@/content/faq";
import { ArrowRightIcon } from "./chat-icons";

type Field = "name" | "email" | "message" | "consent" | "form";
type Status = "idle" | "sending" | "sent";

const EMAIL = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)*\.[^\s@.]{2,}$/;

// The visitor's message goes straight to the messages route; it never passes through the model (AC-114).
export function ChatMessageForm({
  copy,
  lang,
  onBack,
}: {
  copy: ChatCopy;
  lang: Lang;
  onBack: () => void;
}) {
  const id = useId();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [openedAt] = useState(() => Date.now());
  const honeypot = useRef<HTMLInputElement>(null);
  const firstField = useRef<HTMLInputElement>(null);
  const doneHeading = useRef<HTMLHeadingElement>(null);
  const formError = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    firstField.current?.focus();
  }, []);

  useEffect(() => {
    if (status === "sent") doneHeading.current?.focus();
  }, [status]);

  // The form scrolls inside the panel, so a submit error below the fold is brought into view.
  useEffect(() => {
    if (errors.form) formError.current?.scrollIntoView({ block: "nearest" });
  }, [errors.form]);

  const validate = (): Partial<Record<Field, string>> => {
    const next: Partial<Record<Field, string>> = {};
    if (!name.trim()) next.name = copy.form.nameRequired;
    if (!EMAIL.test(email.trim())) next.email = copy.form.emailInvalid;
    if (message.trim().length < CHAT_LIMITS.messageMin) next.message = copy.form.messageShort;
    if (!consent) next.consent = copy.form.consentRequired;
    return next;
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (status === "sending") return;
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) {
      const first = (["name", "email", "message", "consent"] as const).find((field) => found[field]);
      if (first) document.getElementById(`${id}-${first}`)?.focus();
      return;
    }
    setStatus("sending");
    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          message,
          consent,
          website: honeypot.current?.value ?? "",
          elapsedMs: Date.now() - openedAt,
          locale: lang,
        }),
      });
      if (response.ok) {
        setStatus("sent");
        return;
      }
      const body = (await response.json().catch(() => null)) as { error?: { code?: string; details?: { field: string; code: string }[] } } | null;
      const code = body?.error?.code;
      const details = Array.isArray(body?.error?.details) ? body.error.details : [];
      if (details.some((detail) => detail.code === "too_fast")) setErrors({ form: copy.form.tooFast });
      else if (code === "rate_limited") setErrors({ form: copy.form.rateLimited });
      else if (code === "invalid_request" && details.length > 0) {
        const map: Partial<Record<Field, string>> = {};
        for (const detail of details) {
          if (detail.field === "name") map.name = copy.form.nameRequired;
          if (detail.field === "email") map.email = copy.form.emailInvalid;
          if (detail.field === "message") map.message = copy.form.messageShort;
          if (detail.field === "consent") map.consent = copy.form.consentRequired;
        }
        setErrors(Object.keys(map).length > 0 ? map : { form: copy.form.failed });
      } else setErrors({ form: copy.form.failed });
    } catch {
      setErrors({ form: copy.form.failed });
    }
    setStatus("idle");
  };

  if (status === "sent") {
    return (
      <div className="chat-enter flex min-h-[260px] flex-1 flex-col items-center justify-center gap-3 px-5 py-8 text-center">
        <h3 ref={doneHeading} tabIndex={-1} className="display text-[2.5rem] text-chat-ink">
          {copy.form.successTitle}
        </h3>
        <p className="text-chat-muted">{copy.form.successBody}</p>
        <button type="button" onClick={onBack} className="chat-button pill mt-2 bg-sand">
          {copy.form.back}
        </button>
      </div>
    );
  }

  const described = (field: Field) => (errors[field] ? `${id}-${field}-error` : undefined);

  return (
    <form noValidate onSubmit={submit} className="chat-form chat-enter">
      <Labelled id={`${id}-name`} label={copy.form.name} error={errors.name}>
        <input
          ref={firstField}
          id={`${id}-name`}
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={CHAT_LIMITS.nameMax}
          autoComplete="name"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={described("name")}
          className="chat-text"
        />
      </Labelled>
      <Labelled id={`${id}-email`} label={copy.form.email} error={errors.email}>
        <input
          id={`${id}-email`}
          type="email"
          inputMode="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          maxLength={254}
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={described("email")}
          className="chat-text"
        />
      </Labelled>
      <Labelled id={`${id}-message`} label={copy.form.message} error={errors.message} grow>
        <textarea
          id={`${id}-message`}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          maxLength={CHAT_LIMITS.messageMax}
          rows={3}
          placeholder={copy.form.messagePlaceholder}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={described("message")}
          className="chat-text min-h-24 grow resize-none py-3"
        />
      </Labelled>

      {/* Hidden from people and assistive tech; bots that fill every field reveal themselves here. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${id}-website`}>Website</label>
        <input ref={honeypot} id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      <div>
        <label className="flex cursor-pointer items-start gap-2.5 text-[0.8125rem] leading-snug text-chat-ink">
          <input
            id={`${id}-consent`}
            type="checkbox"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={described("consent")}
            className="size-6 shrink-0 accent-ink"
          />
          <span className="pt-0.5">{copy.form.consent}</span>
        </label>
        {errors.consent ? <FieldError id={`${id}-consent-error`}>{errors.consent}</FieldError> : null}
      </div>

      {errors.form ? (
        <p ref={formError} role="alert" className="chat-enter rounded-chat-field bg-yellow px-4 py-3 text-[0.9375rem] leading-snug text-chat-ink">
          {errors.form}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        {/* aria-disabled, not disabled: a disabled button drops focus out of the panel, and Escape with it. */}
        <button type="submit" aria-disabled={status === "sending"} className="chat-button talk flex-1 justify-between aria-disabled:opacity-60">
          {status === "sending" ? copy.form.sending : copy.form.submit}
          <span className="arrow">
            <ArrowRightIcon className="size-[1.125rem]" />
          </span>
        </button>
        <button type="button" onClick={onBack} className="chat-button pill min-h-[3.25rem] bg-sand hover:bg-oat">
          {copy.form.back}
        </button>
      </div>
    </form>
  );
}

// One field grows to fill the sheet, which is as tall as the chat's.
function Labelled({ id, label, error, grow = false, children }: { id: string; label: string; error?: string; grow?: boolean; children: ReactNode }) {
  return (
    <div className={grow ? "flex shrink-0 grow flex-col" : undefined}>
      <label htmlFor={id} className="mb-1.5 block text-[0.8125rem] font-semibold text-chat-ink">
        {label}
      </label>
      {children}
      {error ? <FieldError id={`${id}-error`}>{error}</FieldError> : null}
    </div>
  );
}

// Errors are words on yellow rather than red text, so they stay readable at body contrast.
function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="chat-enter mt-1.5 inline-block self-start rounded-lg bg-yellow px-2.5 py-1 text-[0.8125rem] leading-snug text-chat-ink">
      {children}
    </p>
  );
}
