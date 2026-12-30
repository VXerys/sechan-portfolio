"use client";

import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";

import { chatCopy } from "@/content/chat-copy";
import { isShown } from "@/lib/dom";
import { whenIntroDone } from "@/lib/motion/intro-state";
import { ChatLauncher } from "./chat-launcher";
import { ChatPanelBoundary } from "./chat-panel-error";
import { onOpenChat, type ChatRequest, type PanelRequest } from "./open-chat";
import { useHtmlLang } from "./use-html-lang";

// The panel's code loads on first open, so a page pays only for the launcher (NFR-010).
const loadPanel = () => lazy(() => import("./chat-panel"));

export function ChatWidget() {
  const lang = useHtmlLang();
  const [ready, setReady] = useState(false);
  const [ChatPanel, setChatPanel] = useState(loadPanel);
  const [open, setOpen] = useState(false);
  // Null until the first open: it also decides whether the panel is mounted at all.
  const [request, setRequest] = useState<PanelRequest | null>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  // The launcher waits for the intro. Pages without one (a case study opened directly) carry the boot script's
  // intro-skip class instead, and nothing there would ever finish an intro.
  useEffect(() => {
    const start = () => setReady(true);
    if (!document.documentElement.classList.contains("intro-skip")) return whenIntroDone(start);
    start();
  }, []);

  const show = useCallback((next: ChatRequest) => {
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setRequest((last) => ({ ...next, key: (last?.key ?? 0) + 1 }));
    setOpen(true);
  }, []);

  useEffect(() => onOpenChat(show), [show]);

  const close = useCallback(() => setOpen(false), []);

  // Focus goes back to whatever opened the panel (AC-101). It waits for the commit, because the launcher is not
  // rendered while the panel is open; an opener on a page that is no longer shown hands over to it.
  useEffect(() => {
    if (open || !request) return;
    const from = opener.current;
    const target = from && from !== document.body && isShown(from) ? from : launcher.current;
    target?.focus({ preventScroll: true });
  }, [open, request]);

  if (!ready) return null;

  return (
    <>
      <ChatLauncher ref={launcher} copy={chatCopy[lang]} open={open} controls={request ? "yuzu-panel" : undefined} onOpen={() => show({})} />
      {request ? (
        <ChatPanelBoundary open={open} copy={chatCopy[lang]} onClose={close} onRetry={() => setChatPanel(loadPanel)}>
          <Suspense fallback={null}>
            <ChatPanel open={open} lang={lang} request={request} onClose={close} />
          </Suspense>
        </ChatPanelBoundary>
      ) : null}
    </>
  );
}
