"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

import { chatCopy, yuzuAvatar } from "@/content/chat-copy";
import { whenIntroDone } from "@/lib/motion/intro-state";
import { useHtmlLang } from "./use-html-lang";

// The panel's code loads on first open, so the home page pays only for the launcher (NFR-012).
const ChatPanel = dynamic(() => import("./chat-panel"), { ssr: false });

export function ChatWidget() {
  const lang = useHtmlLang();
  const copy = chatCopy[lang];
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);

  useEffect(() => whenIntroDone(() => setReady(true)), []);

  const toggle = () => {
    setMounted(true);
    setOpen((value) => !value);
  };

  const close = useCallback(() => {
    setOpen(false);
    launcher.current?.focus({ preventScroll: true });
  }, []);

  if (!ready) return null;

  return (
    <>
      <button
        ref={launcher}
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls={mounted ? "yuzu-panel" : undefined}
        aria-label={copy.launcherAria}
        data-cursor="hide"
        className={`chat-launcher fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-30 items-center gap-2 rounded-chat-pill bg-chat-launcher-bg py-1.5 pl-1.5 pr-4 font-medium text-chat-launcher-fg shadow-chat md:bottom-6 md:right-6 ${open ? "hidden md:flex" : "flex"}`}
      >
        <Image src={yuzuAvatar.src} width={36} height={36} alt="" unoptimized priority={false} className="size-9 rounded-full" />
        <span>{copy.launcher}</span>
      </button>
      {mounted ? <ChatPanel open={open} lang={lang} onClose={close} /> : null}
    </>
  );
}
