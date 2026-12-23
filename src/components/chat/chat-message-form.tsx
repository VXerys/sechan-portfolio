"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";

import { CHAT_LIMITS, type ChatCopy } from "@/content/chat-copy";
import type { Lang } from "@/content/faq";
import { BackIcon } from "./chat-icons";

type Field = "name" | "email" | "message" | "consent" | "form";
type Status = "idle" | "sending" | "sent";

const EMAIL = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)*\.[^\s@.]{2,}$/;

// The visitor's message goes straight to the messages route; it never passes through the model (AC-114).
export function ChatMessageForm({
  copy,
  lang,
  conversationId,
  onBack,
}: {
  copy: ChatCopy;
  lang: Lang;
  conversationId: string;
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
          conversationId,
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
      <div className="flex flex-1 flex-col justify-center gap-3 px-5 py-8 text-center">
        <h3 ref={doneHeading} tabIndex={-1} className="text-xl font-semibold text-chat-ink">
          {copy.form.successTitle}
        </h3>
        <p className="text-chat-muted">{copy.form.successBody}</p>
        <button type="button" onClick={onBack} className="chat-pill mx-auto mt-2 border border-chat-border px-5 text-chat-ink hover:bg-chat-bot-bg">
          {copy.form.back}
        </button>
      </div>
    );
  }

  const fieldClass = "w-full rounded-chat-field border border-chat-border bg-chat-input-bg px-4 py-3 text-chat-ink placeholder:text-chat-muted focus:border-chat-ink focus:outline-none";
  const described = (field: Field) => (errors[field] ? `${id}-${field}-error` : undefined);

  return (
    <form noValidate onSubmit={submit} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5 pt-2" aria-labelledby={`${id}-title`}>
      <button type="button" onClick={onBack} className="chat-tap -ml-2 flex w-fit items-center gap-1 rounded-chat-pill px-2 text-sm text-chat-muted hover:text-chat-ink">
        <BackIcon className="size-4" />
        {copy.form.back}
      </button>
      <h3 id={`${id}-title`} className="mt-3 text-xl font-semibold text-chat-ink">
        {copy.form.title}
      </h3>
      <p className="mt-1 text-sm text-chat-muted">{copy.form.subtitle}</p>

      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor={`${id}-name`} className="mb-1.5 block text-sm font-medium text-chat-ink">
            {copy.form.name}
          </label>
          <input
            ref={firstField}
            id={`${id}-name`}
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={CHAT_LIMITS.nameMax}
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={described("name")}
            className={fieldClass}
          />
          {errors.name ? <p id={`${id}-name-error`} className="mt-1 text-sm text-chat-ink">{errors.name}</p> : null}
        </div>
        <div>
          <label htmlFor={`${id}-email`} className="mb-1.5 block text-sm font-medium text-chat-ink">
            {copy.form.email}
          </label>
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
            className={fieldClass}
          />
          {errors.email ? <p id={`${id}-email-error`} className="mt-1 text-sm text-chat-ink">{errors.email}</p> : null}
        </div>
        <div>
          <label htmlFor={`${id}-message`} className="mb-1.5 block text-sm font-medium text-chat-ink">
            {copy.form.message}
          </label>
          <textarea
            id={`${id}-message`}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            maxLength={CHAT_LIMITS.messageMax}
            rows={4}
            placeholder={copy.form.messagePlaceholder}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={described("message")}
            className={`${fieldClass} resize-none`}
          />
          {errors.message ? <p id={`${id}-message-error`} className="mt-1 text-sm text-chat-ink">{errors.message}</p> : null}
        </div>

        {/* Hidden from people and assistive tech; bots that fill every field reveal themselves here. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor={`${id}-website`}>Website</label>
          <input ref={honeypot} id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </div>

        <div>
          <label className="flex cursor-pointer items-start gap-3 text-sm leading-snug text-chat-ink">
            <input
              id={`${id}-consent`}
              type="checkbox"
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
              aria-invalid={Boolean(errors.consent)}
              aria-describedby={described("consent")}
              className="mt-0.5 size-5 shrink-0 accent-chat-accent"
            />
            <span>{copy.form.consent}</span>
          </label>
          {errors.consent ? <p id={`${id}-consent-error`} className="mt-1 text-sm text-chat-ink">{errors.consent}</p> : null}
        </div>
      </div>

      {errors.form ? (
        <p ref={formError} role="alert" className="mt-4 rounded-chat-field border border-chat-border px-4 py-3 text-sm text-chat-ink">
          {errors.form}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={status === "sending"}
        className="chat-pill mt-5 w-full bg-chat-accent font-semibold text-chat-accent-fg disabled:opacity-60"
      >
        {status === "sending" ? copy.form.sending : copy.form.submit}
      </button>
    </form>
  );
}
