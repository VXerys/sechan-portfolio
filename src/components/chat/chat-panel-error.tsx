"use client";

import { catchError } from "next/error";
import { useEffect, useId, useRef } from "react";

import { Close } from "@/components/art/icons";
import type { ChatCopy } from "@/content/chat-copy";
import { profile } from "@/content/portfolio";

type Props = { open: boolean; copy: ChatCopy; onClose: () => void; onRetry: () => void };

// Stands in for the panel when its code cannot be loaded or it fails while rendering, so the page stays up and the
// visitor still has a way to reach Sechan.
function ChatPanelError({ open, copy, onClose, onRetry }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (open) box.current?.focus({ preventScroll: true });
  }, [open]);

  if (!open) return null;

  return (
    <div
      ref={box}
      id="yuzu-panel"
      role="alertdialog"
      aria-labelledby={titleId}
      aria-describedby={`${titleId}-text`}
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
      className="chat-panel"
    >
      <div className="chat-sheet chat-sheet-short">
        <header className="flex items-center gap-3">
          <h2 id={titleId} className="min-w-0 flex-1 text-[1.0625rem] leading-tight font-semibold">
            {copy.title}
          </h2>
          <button type="button" onClick={onClose} aria-label={copy.close} title={copy.close} className="chat-icon-button size-11 bg-sand text-chat-ink [--tilt:90deg] hover:bg-oat">
            <Close />
          </button>
        </header>
        <p id={`${titleId}-text`}>{copy.errors.panel}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onRetry} className="chat-leave px-5">
            {copy.retry}
          </button>
          {profile.email ? (
            <a href={`mailto:${profile.email}`} className="chat-leave inline-flex items-center justify-center bg-ink px-5 text-paper">
              {copy.emailSechan}
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export const ChatPanelBoundary = catchError((props: Props, { reset }) => (
  <ChatPanelError
    {...props}
    onRetry={() => {
      // A fresh import first: React keeps the failed one, and resetting alone would throw it again.
      props.onRetry();
      reset();
    }}
  />
));
