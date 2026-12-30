"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useEffectEvent, useId, useReducer, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";

import { Close } from "@/components/art/icons";
import { Sprite } from "@/components/art/sprite";
import { goToSection, setScrollLocked } from "@/components/motion/smooth-scroll";
import { art } from "@/content/art";
import { CHAT_LIMITS, chatCopy, sectionLabels } from "@/content/chat-copy";
import { faq, type Lang } from "@/content/faq";
import {
  followUps,
  historyFor,
  isSource,
  newId,
  restoreState,
  saveState,
  starterQuestions,
  STORAGE_KEY,
  type ChatState,
  type Entry,
} from "@/lib/chat/client";
import { cx } from "@/lib/cx";
import { findShown } from "@/lib/dom";
import { ArrowRightIcon, CopyIcon, NewChatIcon, StopIcon, ThumbIcon } from "./chat-icons";
import { ChatMarkdown } from "./chat-markdown";
import { ChatMessageForm } from "./chat-message-form";
import type { PanelRequest } from "./open-chat";
import { usePhone } from "./use-phone";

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

// Answers that end in "write to Sechan" turn the message button into the main action.
const MESSAGE_FAQS = new Set(["start-project", "cost", "freelance", "start-date"]);

const CID_KEY = "yuzu:cid";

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

// A tab can still hold an id from before ids were always UUIDs; the server would refuse every question sent with it.
function storedConversationId(): string {
  const stored = readSession(CID_KEY);
  return stored && /^[0-9a-f-]{36}$/i.test(stored) ? stored : newId();
}

type Pending = { controller: AbortController; question: string };

// Closer than this and the change in the visual viewport is browser chrome, not an on-screen keyboard.
const KEYBOARD_MIN = 120;

type Props = { open: boolean; lang: Lang; request: PanelRequest; onClose: () => void };

export default function ChatPanel({ open, lang, request, onClose }: Props) {
  const copy = chatCopy[lang];
  const titleId = useId();
  const [state, dispatch] = useReducer(reducer, null, () => restoreState(readSession(STORAGE_KEY)));
  const [conversationId, setConversationId] = useState(storedConversationId);
  const [view, setView] = useState<"chat" | "message">("chat");
  const [input, setInput] = useState("");
  const [pending, setPending] = useState<Pending | null>(null);
  const [fresh, setFresh] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [inset, setInset] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const composing = useRef(false);
  const phone = usePhone();

  useEffect(() => writeSession(STORAGE_KEY, saveState(state)), [state]);
  useEffect(() => writeSession(CID_KEY, conversationId), [conversationId]);

  // Focus moves into the panel on open; the widget gives it back to the opener on close (AC-101).
  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => {
      // On a phone, focusing the field would raise the keyboard over the answer the visitor just asked for.
      const answering = view === "chat" && Boolean(request.faqId ?? request.question) && phone;
      // Otherwise the first field of whichever form is showing: the question box, or the message form's name.
      const target = answering ? panel.current : panel.current?.querySelector<HTMLElement>('form textarea, form input:not([tabindex="-1"])');
      target?.focus({ preventScroll: true });
    }, 30);
    return () => window.clearTimeout(id);
  }, [open, view, request, phone]);

  // On phones the sheet is modal (AC-102): until it closes, the page behind does not scroll, and inert keeps focus,
  // taps and a screen reader's cursor out of it. The scrim stays live because a tap on it closes the sheet.
  useEffect(() => {
    if (!open || !phone) return;
    const behind = [...document.body.children].filter((el) => el !== panel.current && el !== scrim.current && !el.hasAttribute("inert"));
    behind.forEach((el) => el.setAttribute("inert", ""));
    setScrollLocked(true);
    return () => {
      behind.forEach((el) => el.removeAttribute("inert"));
      setScrollLocked(false);
    };
  }, [open, phone]);

  // The on-screen keyboard shrinks the visual viewport but not the layout one, so the sheet is lifted above it.
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!open || !viewport) return;
    const update = () => setInset(phone ? Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) : 0);
    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
    };
  }, [open, phone]);

  // The latest question goes to the top of the log, so its answer is read from the first line, not the last.
  useEffect(() => {
    const el = log.current;
    if (!el) return;
    const question = [...el.querySelectorAll<HTMLElement>(".chat-bubble-user")].at(-1);
    const top = question ? question.offsetTop - 6 : 0;
    el.scrollTo({ top, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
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
    if (event.key === "Tab" && phone && panel.current) {
      const focusable = panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), textarea, input:not([tabindex="-1"])');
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
    if (phone) onClose();
    if (!href.startsWith("/#") || !findShown(href.slice(1))) return;
    event.preventDefault();
    // A frame later the sheet has closed and released the scroll lock.
    requestAnimationFrame(() => goToSection(href.slice(1)));
  };

  // The control that asked (a chip, Send, Retry) is about to leave the page. Without this, focus would fall out of the
  // panel, and Escape and Tab with it. On a phone the panel takes it, so the keyboard stays down.
  const keepFocus = () => {
    if (document.activeElement === field.current) return;
    (phone ? panel : field).current?.focus({ preventScroll: true });
  };

  const answerFaq = (id: string) => {
    const entry = faq.find((item) => item.id === id);
    if (!entry) return;
    keepFocus();
    pending?.controller.abort();
    setPending(null);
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
        offerMessage: MESSAGE_FAQS.has(id),
        logId: null,
        rating: null,
        retry: null,
      },
    });
  };

  const ask = async (raw: string) => {
    const question = raw.trim();
    if (question.length < CHAT_LIMITS.questionMin || question.length > CHAT_LIMITS.questionMax) return;
    keepFocus();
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
        const failure = body?.error as { code?: string; details?: { scope?: string } } | undefined;
        const code = failure?.code;
        // "daily" is the budget all visitors share: this visitor did nothing to slow down for.
        if (code === "rate_limited") error(failure?.details?.scope === "daily" ? copy.errors.dailyLimit : copy.errors.rateLimited, null);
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

  // A question chosen on the page itself (the Ask Yuzu card) runs once the panel is up.
  const run = useEffectEvent((next: PanelRequest) => {
    if (!next.faqId && !next.question) return;
    setView("chat");
    if (next.faqId) answerFaq(next.faqId);
    else if (next.question) void ask(next.question);
  });
  const handled = useRef(0);
  useEffect(() => {
    if (handled.current === request.key) return;
    handled.current = request.key;
    run(request);
  }, [request]);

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
  const writing = view === "message";
  // Stands out only when the last answer pointed at it (AC-107), so one button serves the whole conversation.
  const suggestMessage = last?.role === "bot" && last.offerMessage && !pending;

  return (
    <>
      <div ref={scrim} className="chat-scrim" onClick={close} aria-hidden="true" hidden={!open} />
      <div
        ref={panel}
        id="yuzu-panel"
        role="dialog"
        aria-modal={phone || undefined}
        aria-labelledby={titleId}
        tabIndex={-1}
        hidden={!open}
        onKeyDown={onKeyDown}
        data-keyboard={inset > KEYBOARD_MIN || undefined}
        style={{ "--keyboard": `${inset}px` } as CSSProperties}
        className="chat-panel"
      >
        {/* Yuzu sits on the top edge, as on the canvas. Decorative: the greeting below says the same. */}
        <div aria-hidden="true" className="chat-seat">
          <Image src={art.yuzuSeat.src} alt="" unoptimized className="boil block h-auto w-full" />
          <span className="chat-hello">{copy.hello}</span>
        </div>

        <div className="chat-sheet" data-lenis-prevent>
          <header className="flex items-center gap-3 border-b-2 border-sand px-1 pb-3">
            <Sprite src={art.yuzuFace.src} frames={art.yuzuFace.frames} mode="blink" alt="" className="w-11 shrink-0" />
            <div key={view} className="chat-enter min-w-0 flex-1">
              <h2 id={titleId} className="text-[1.0625rem] leading-tight font-semibold">
                {writing ? copy.form.title : copy.title}
              </h2>
              <p className="mt-0.5 text-[0.8125rem] leading-tight text-chat-muted">{writing ? copy.form.subtitle : copy.subtitle}</p>
            </div>
            <button type="button" onClick={close} aria-label={copy.close} title={copy.close} className="chat-icon-button size-11 bg-sand text-chat-ink [--tilt:90deg] hover:bg-oat">
              <Close />
            </button>
          </header>

          {writing ? (
            <ChatMessageForm copy={copy} lang={lang} onBack={() => setView("chat")} />
          ) : (
            <>
              <div ref={log} className="chat-log">
                <div role="log" aria-live="polite" aria-relevant="additions" aria-label={copy.dialogLabel} className="flex flex-col gap-2.5">
                  <Bubble>{copy.greeting}</Bubble>

                  {state.entries.map((entry) =>
                    entry.role === "user" ? (
                      <p key={entry.id} className="chat-bubble chat-bubble-user chat-enter">
                        <span className="sr-only">{copy.you}: </span>
                        {entry.text}
                      </p>
                    ) : (
                      <div key={entry.id} className="flex max-w-[92%] flex-col gap-2 self-start">
                        <Bubble tone={entry.kind === "error" ? "error" : "default"}>
                          <span className="sr-only">{copy.yuzu}: </span>
                          <ChatMarkdown text={entry.text} reveal={entry.kind !== "error" && fresh === entry.id} />
                        </Bubble>

                        {entry.sources.length > 0 || entry.kind === "answer" ? (
                          <div className="chat-enter flex flex-wrap items-center gap-1.5">
                            {entry.sources.length > 0 ? (
                              <ul aria-label={copy.sources} className="flex min-w-0 flex-wrap gap-1.5">
                                {entry.sources.map((source) => (
                                  <li key={source.id}>
                                    <Link href={source.href} onClick={(event) => onSource(event, source.href)} className="chat-source">
                                      {source.label}
                                      <ArrowRightIcon className="size-3" />
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            ) : null}
                            {entry.kind === "answer" ? (
                              <div className="ml-auto flex items-center">
                                <button type="button" onClick={() => void copyText(entry)} aria-label={copy.copy} title={copy.copy} className="chat-icon-button size-9 [--tilt:-8deg]">
                                  <CopyIcon className="size-[1.125rem]" />
                                </button>
                                {entry.logId ? (
                                  <>
                                    <button type="button" onClick={() => void rate(entry, 1)} aria-label={copy.helpful} title={copy.helpful} aria-pressed={entry.rating === 1} aria-disabled={entry.rating !== null} className="chat-icon-button size-9 [--tilt:-14deg]">
                                      <ThumbIcon className="size-[1.125rem]" />
                                    </button>
                                    <button type="button" onClick={() => void rate(entry, -1)} aria-label={copy.notHelpful} title={copy.notHelpful} aria-pressed={entry.rating === -1} aria-disabled={entry.rating !== null} className="chat-icon-button size-9 [--tilt:-14deg]">
                                      <ThumbIcon down className="size-[1.125rem]" />
                                    </button>
                                  </>
                                ) : null}
                              </div>
                            ) : null}
                          </div>
                        ) : null}

                        {entry.retry ? (
                          <button type="button" onClick={() => void ask(entry.retry ?? "")} disabled={Boolean(pending)} className="chat-chip chat-enter self-start">
                            {copy.retry}
                          </button>
                        ) : null}
                        {copied === entry.id ? (
                          <p className="chat-enter text-[0.8125rem] text-chat-muted" role="status">
                            {copy.copied}
                          </p>
                        ) : null}
                        {entry.rating !== null ? (
                          <p className="chat-enter text-[0.8125rem] text-chat-muted" role="status">
                            {copy.feedbackThanks}
                          </p>
                        ) : null}
                      </div>
                    ),
                  )}

                  {pending ? (
                    <p className="chat-thinking" role="status">
                      {copy.loading}
                    </p>
                  ) : null}
                </div>

                {chips.length > 0 ? (
                  <ul aria-label={copy.suggestions} className="mt-auto flex flex-wrap gap-1.5 pt-1">
                    {chips.map((chip, index) => (
                      <li key={chip.id} className="chat-enter" style={{ "--i": index } as CSSProperties}>
                        <button type="button" onClick={() => answerFaq(chip.id)} className="chat-chip">
                          {chip.question[lang]}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>

              <div className="flex flex-none gap-2">
                <button type="button" onClick={() => setView("message")} className={cx("chat-leave", suggestMessage && "bg-ink text-paper")}>
                  {copy.leaveMessage}
                </button>
                {state.entries.length > 0 ? (
                  <button type="button" onClick={reset} aria-label={copy.newChat} title={copy.newChat} className="chat-icon-button size-11 bg-sand text-chat-ink [--tilt:180deg] hover:bg-oat">
                    <NewChatIcon className="size-5" />
                  </button>
                ) : null}
              </div>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  submit();
                }}
                className="chat-field"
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
                  className="chat-input"
                />
                {pending ? (
                  <button type="button" onClick={stop} aria-label={copy.stop} title={copy.stop} className="chat-send">
                    <StopIcon className="size-5" />
                  </button>
                ) : (
                  <button type="submit" disabled={input.trim().length < CHAT_LIMITS.questionMin} aria-label={copy.send} title={copy.send} className="chat-send">
                    <ArrowRightIcon className="size-[1.125rem]" />
                  </button>
                )}
              </form>
              {left <= 100 ? (
                <p id={`${titleId}-count`} className="chat-enter px-2 text-xs text-chat-muted" aria-live="polite">
                  {copy.charsLeft(left)}
                </p>
              ) : null}
              <p className="px-2 text-xs leading-snug text-chat-muted">{copy.privacy}</p>
            </>
          )}
        </div>
      </div>
    </>
  );
}

function Bubble({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "error" }) {
  return <div className={cx("chat-bubble", tone === "error" ? "chat-bubble-error chat-enter" : "chat-bubble-bot")}>{children}</div>;
}
