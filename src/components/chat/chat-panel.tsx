"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useId, useReducer, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";

import { setScrollLocked } from "@/components/motion/smooth-scroll";
import { goToSection } from "@/components/site/menu";
import { CHAT_LIMITS, chatCopy, sectionLabels, yuzuAvatar } from "@/content/chat-copy";
import { faq, type Lang } from "@/content/faq";
import {
  followUps,
  historyFor,
  isSource,
  restoreState,
  saveState,
  starterQuestions,
  STORAGE_KEY,
  type ChatState,
  type Entry,
} from "@/lib/chat/client";
import { CloseIcon, CopyIcon, MailIcon, NewChatIcon, SendIcon, StopIcon, ThumbIcon } from "./chat-icons";
import { ChatMarkdown } from "./chat-markdown";
import { ChatMessageForm } from "./chat-message-form";

type Action =
  | { type: "user"; entry: Entry }
  | { type: "bot"; entry: Entry; asked?: string }
  | { type: "rate"; id: string; rating: 1 | -1 }
  | { type: "reset" };

function reducer(state: ChatState, action: Action): ChatState {
  switch (action.type) {
    case "user":
      return { ...state, entries: [...state.entries, action.entry] };
    case "bot":
      return {
        entries: [...state.entries, action.entry],
        asked: action.asked && !state.asked.includes(action.asked) ? [...state.asked, action.asked] : state.asked,
      };
    case "rate":
      return {
        ...state,
        entries: state.entries.map((entry) => (entry.id === action.id && entry.role === "bot" ? { ...entry, rating: action.rating } : entry)),
      };
    case "reset":
      return { entries: [], asked: [] };
  }
}

const CID_KEY = "yuzu:cid";
const MOBILE = "(max-width: 767px)";

function readSession(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeSession(key: string, value: string): void {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // Private mode or a full quota: the chat still works, it just won't survive a reload.
  }
}

function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

type Pending = { controller: AbortController; question: string };

export default function ChatPanel({ open, lang, onClose }: { open: boolean; lang: Lang; onClose: () => void }) {
  const copy = chatCopy[lang];
  const titleId = useId();
  const [state, dispatch] = useReducer(reducer, null, () => restoreState(readSession(STORAGE_KEY)));
  const [conversationId, setConversationId] = useState(() => readSession(CID_KEY) ?? newId());
  const [view, setView] = useState<"chat" | "message">("chat");
  const [input, setInput] = useState("");
  const [pending, setPending] = useState<Pending | null>(null);
  const [fresh, setFresh] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [inset, setInset] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const composing = useRef(false);

  useEffect(() => writeSession(STORAGE_KEY, saveState(state)), [state]);
  useEffect(() => writeSession(CID_KEY, conversationId), [conversationId]);

  // Focus moves into the panel on open; the launcher takes it back on close (AC-101).
  useEffect(() => {
    if (!open) return;
    // The first field of whichever form is showing: the question box, or the message form's name field.
    const id = window.setTimeout(() => {
      panel.current?.querySelector<HTMLElement>('form textarea, form input:not([tabindex="-1"])')?.focus({ preventScroll: true });
    }, 30);
    return () => window.clearTimeout(id);
  }, [open, view]);

  // On phones the sheet is modal: the page behind stops scrolling until it closes (AC-102).
  useEffect(() => {
    if (!open || !window.matchMedia(MOBILE).matches) return;
    setScrollLocked(true);
    return () => setScrollLocked(false);
  }, [open]);

  // The on-screen keyboard shrinks the visual viewport but not the layout one, so the sheet is lifted above it.
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!open || !viewport) return;
    const update = () => {
      if (!window.matchMedia(MOBILE).matches) return setInset(0);
      setInset(Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop));
    };
    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
    };
  }, [open]);

  useEffect(() => {
    const el = log.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [state.entries.length, pending, view]);

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(null), 2000);
    return () => window.clearTimeout(id);
  }, [copied]);

  const close = useCallback(() => {
    pending?.controller.abort();
    onClose();
  }, [onClose, pending]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      close();
      return;
    }
    // Focus stays inside the sheet on phones, where it covers the page.
    if (event.key === "Tab" && window.matchMedia(MOBILE).matches && panel.current) {
      const focusable = panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), textarea, input:not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])');
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  // A source on this page scrolls into view; anything else is a client navigation, so the conversation stays open.
  const onSource = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (window.matchMedia(MOBILE).matches) onClose();
    if (!href.startsWith("/#") || !document.getElementById(href.slice(2))) return;
    event.preventDefault();
    // A frame later the sheet has closed and released the scroll lock.
    requestAnimationFrame(() => goToSection(href.slice(1)));
  };

  const answerFaq = (id: string) => {
    const entry = faq.find((item) => item.id === id);
    if (!entry || pending) return;
    dispatch({ type: "user", entry: { id: newId(), role: "user", text: entry.question[lang] } });
    const botId = newId();
    setFresh(botId);
    dispatch({
      type: "bot",
      asked: id,
      entry: {
        id: botId,
        role: "bot",
        kind: "faq",
        text: entry.answer[lang],
        sources: [{ id: `faq:${id}`, label: sectionLabels[entry.href] ?? "FAQ", href: entry.href }],
        offerMessage: ["start-project", "cost", "freelance", "start-date"].includes(id),
        logId: null,
        rating: null,
        retry: null,
      },
    });
  };

  const ask = async (raw: string) => {
    const question = raw.trim();
    if (question.length < CHAT_LIMITS.questionMin || question.length > CHAT_LIMITS.questionMax) return;
    pending?.controller.abort();
    const history = historyFor(state.entries);
    const controller = new AbortController();
    dispatch({ type: "user", entry: { id: newId(), role: "user", text: question } });
    setInput("");
    setPending({ controller, question });
    const botId = newId();
    const error = (text: string, retry: string | null) =>
      dispatch({ type: "bot", entry: { id: botId, role: "bot", kind: "error", text, sources: [], offerMessage: true, logId: null, rating: null, retry } });
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, history, locale: lang, conversationId }),
        signal: controller.signal,
      });
      const body = (await response.json().catch(() => null)) as Record<string, unknown> | null;
      if (response.ok && body && typeof body.answer === "string") {
        setFresh(botId);
        dispatch({
          type: "bot",
          entry: {
            id: botId,
            role: "bot",
            kind: "answer",
            text: body.answer,
            status: typeof body.status === "string" ? body.status : undefined,
            sources: Array.isArray(body.sources) ? body.sources.filter(isSource).slice(0, 3) : [],
            offerMessage: body.offerMessage === true,
            logId: typeof body.logId === "string" ? body.logId : null,
            rating: null,
            retry: null,
          },
        });
      } else {
        const code = (body?.error as { code?: string } | undefined)?.code;
        if (code === "rate_limited") error(copy.errors.rateLimited, null);
        else if (code === "unavailable") error(copy.errors.unavailable, question);
        else if (code === "invalid_request") error(copy.errors.invalid, null);
        else error(copy.errors.generic, question);
      }
    } catch {
      if (!controller.signal.aborted) error(copy.errors.network, question);
    } finally {
      setPending((current) => (current?.controller === controller ? null : current));
    }
  };

  const stop = () => {
    pending?.controller.abort();
    setPending(null);
    field.current?.focus();
  };

  const rate = async (entry: Entry, rating: 1 | -1) => {
    if (entry.role !== "bot" || !entry.logId || entry.rating !== null) return;
    dispatch({ type: "rate", id: entry.id, rating });
    try {
      await fetch("/api/chat/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ logId: entry.logId, rating: rating === 1 ? "up" : "down" }),
      });
    } catch {
      // A lost rating is not worth interrupting the visitor for.
    }
  };

  const copyText = async (entry: Entry) => {
    try {
      await navigator.clipboard.writeText(entry.text);
      setCopied(entry.id);
    } catch {
      setCopied(null);
    }
  };

  const reset = () => {
    pending?.controller.abort();
    setPending(null);
    dispatch({ type: "reset" });
    setConversationId(newId());
    setView("chat");
    field.current?.focus();
  };

  const submit = () => {
    if (pending || composing.current) return;
    void ask(input);
  };

  const last = state.entries.at(-1);
  const chips = state.entries.length === 0 ? starterQuestions() : last?.role === "bot" && last.kind !== "error" && !pending ? followUps(state.asked) : [];
  const left = CHAT_LIMITS.questionMax - input.length;

  return (
    <div
      ref={panel}
      id="yuzu-panel"
      role="dialog"
      aria-modal={false}
      aria-labelledby={titleId}
      hidden={!open}
      onKeyDown={onKeyDown}
      data-lenis-prevent
      style={inset ? { transform: `translateY(-${inset}px)` } : undefined}
      className="chat-panel fixed inset-x-0 bottom-0 z-[65] flex h-[88dvh] max-h-[88dvh] flex-col overflow-hidden rounded-t-chat-sheet bg-chat-surface text-chat-ink shadow-chat md:inset-x-auto md:bottom-24 md:right-6 md:h-[640px] md:max-h-[calc(100dvh-8rem)] md:w-[400px] md:rounded-chat-panel"
    >
      <header className="flex items-center gap-3 border-b border-chat-border px-4 py-3">
        <Image src={yuzuAvatar.src} width={40} height={40} alt="" unoptimized className="size-10 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1">
          <h2 id={titleId} className="text-base font-semibold leading-tight">
            {copy.title}
          </h2>
          <p className="truncate text-xs text-chat-muted">{copy.subtitle}</p>
        </div>
        <button type="button" onClick={reset} aria-label={copy.newChat} title={copy.newChat} className="chat-icon-button">
          <NewChatIcon className="size-5" />
        </button>
        <button type="button" onClick={close} aria-label={copy.close} title={copy.close} className="chat-icon-button">
          <CloseIcon className="size-5" />
        </button>
      </header>

      {view === "message" ? (
        <ChatMessageForm copy={copy} lang={lang} conversationId={conversationId} onBack={() => setView("chat")} />
      ) : (
        <>
          <div ref={log} role="log" aria-live="polite" aria-relevant="additions" aria-label={copy.dialogLabel} className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4">
            <BotRow>
              <p>{copy.greeting}</p>
            </BotRow>

            {state.entries.map((entry) =>
              entry.role === "user" ? (
                <div key={entry.id} className="flex justify-end">
                  <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-chat-bubble rounded-br-chat-tail bg-chat-user-bg px-4 py-2.5 text-chat-user-fg">
                    <span className="sr-only">{copy.you}: </span>
                    {entry.text}
                  </p>
                </div>
              ) : (
                <BotRow key={entry.id} tone={entry.kind === "error" ? "error" : "default"}>
                  <span className="sr-only">{copy.yuzu}: </span>
                  <ChatMarkdown text={entry.text} reveal={entry.kind !== "error" && fresh === entry.id} />

                  {/* Sources and the answer actions share one row, so the 640 px panel keeps room for the loading line. */}
                  {entry.sources.length > 0 || entry.kind === "answer" ? (
                    <div className="mt-3 flex flex-wrap items-end gap-x-1.5 gap-y-1">
                      {entry.sources.length > 0 ? (
                        <div className="min-w-0">
                          <p className="mb-1.5 text-xs text-chat-muted">{copy.sources}</p>
                          <ul className="flex flex-wrap gap-1.5">
                            {entry.sources.map((source) => (
                              <li key={source.id}>
                                <Link href={source.href} onClick={(event) => onSource(event, source.href)} className="chat-chip">
                                  {source.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                      {entry.kind === "answer" ? (
                        <div className="ml-auto flex items-center">
                          <button type="button" onClick={() => void copyText(entry)} aria-label={copy.copy} title={copy.copy} className="chat-icon-button chat-icon-button-sm">
                            <CopyIcon className="size-4" />
                          </button>
                          {entry.logId ? (
                            <>
                              <button
                                type="button"
                                onClick={() => void rate(entry, 1)}
                                aria-label={copy.helpful}
                                aria-pressed={entry.rating === 1}
                                disabled={entry.rating !== null}
                                className="chat-icon-button chat-icon-button-sm aria-pressed:text-chat-accent"
                              >
                                <ThumbIcon className="size-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void rate(entry, -1)}
                                aria-label={copy.notHelpful}
                                aria-pressed={entry.rating === -1}
                                disabled={entry.rating !== null}
                                className="chat-icon-button chat-icon-button-sm aria-pressed:text-chat-accent"
                              >
                                <ThumbIcon down className="size-4" />
                              </button>
                            </>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  ) : null}

                  {entry.retry || entry.offerMessage ? (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {entry.retry ? (
                        <button type="button" onClick={() => void ask(entry.retry ?? "")} disabled={Boolean(pending)} className="chat-chip">
                          {copy.retry}
                        </button>
                      ) : null}
                      {entry.offerMessage ? (
                        <button type="button" onClick={() => setView("message")} className="chat-chip chat-chip-accent">
                          <MailIcon className="size-4" />
                          {copy.leaveMessage}
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                  {copied === entry.id ? (
                    <p className="mt-1 text-xs text-chat-muted" role="status">
                      {copy.copied}
                    </p>
                  ) : null}
                  {entry.role === "bot" && entry.rating !== null ? (
                    <p className="mt-1 text-xs text-chat-muted" role="status">
                      {copy.feedbackThanks}
                    </p>
                  ) : null}
                </BotRow>
              ),
            )}

            {pending ? (
              <BotRow>
                <p className="chat-thinking" role="status">
                  {copy.loading}
                </p>
              </BotRow>
            ) : null}

            {chips.length > 0 ? (
              <div className="pl-10">
                <p className="sr-only">{copy.suggestions}</p>
                <ul className="flex flex-col items-start gap-2">
                  {chips.map((chip) => (
                    <li key={chip.id}>
                      <button type="button" onClick={() => answerFaq(chip.id)} className="chat-chip text-left">
                        {chip.question[lang]}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <div className="border-t border-chat-border px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                submit();
              }}
              className="flex items-end gap-2 rounded-chat-field border border-chat-border bg-chat-input-bg p-1.5 pl-3 focus-within:border-chat-ink"
            >
              <label htmlFor={`${titleId}-input`} className="sr-only">
                {copy.inputLabel}
              </label>
              <textarea
                ref={field}
                id={`${titleId}-input`}
                value={input}
                onChange={(event) => setInput(event.target.value.slice(0, CHAT_LIMITS.questionMax))}
                onCompositionStart={() => (composing.current = true)}
                onCompositionEnd={() => (composing.current = false)}
                onKeyDown={(event) => {
                  // Enter sends, Shift+Enter breaks the line; IME composition (e.g. Japanese input) never sends.
                  if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                    event.preventDefault();
                    submit();
                  }
                }}
                rows={1}
                maxLength={CHAT_LIMITS.questionMax}
                placeholder={copy.placeholder}
                aria-describedby={left <= 100 ? `${titleId}-count` : undefined}
                className="chat-input max-h-32 min-h-10 flex-1 resize-none bg-transparent py-2 text-chat-ink placeholder:text-chat-muted focus:outline-none"
              />
              {pending ? (
                <button type="button" onClick={stop} aria-label={copy.stop} title={copy.stop} className="chat-send">
                  <StopIcon className="size-5" />
                </button>
              ) : (
                <button type="submit" disabled={input.trim().length < CHAT_LIMITS.questionMin} aria-label={copy.send} title={copy.send} className="chat-send">
                  <SendIcon className="size-5" />
                </button>
              )}
            </form>
            <div className="mt-2 flex items-start justify-between gap-3">
              <p className="text-xs leading-snug text-chat-muted">{copy.privacy}</p>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <button type="button" onClick={() => setView("message")} className="chat-tap whitespace-nowrap rounded-chat-pill px-2 text-xs font-medium text-chat-ink underline underline-offset-2">
                  {copy.leaveMessage}
                </button>
                {left <= 100 ? (
                  <p id={`${titleId}-count`} className="text-[0.7rem] text-chat-muted" aria-live="polite">
                    {copy.charsLeft(left)}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function BotRow({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "error" }) {
  return (
    <div className="flex items-start gap-2">
      <Image src={yuzuAvatar.src} width={32} height={32} alt="" unoptimized className="mt-0.5 size-8 shrink-0 rounded-full" />
      <div
        className={`min-w-0 max-w-[85%] break-words rounded-chat-bubble rounded-bl-chat-tail px-4 py-2.5 ${tone === "error" ? "border border-chat-border bg-transparent" : "bg-chat-bot-bg"}`}
      >
        {children}
      </div>
    </div>
  );
}
