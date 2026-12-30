"use client";

import { useId, useState } from "react";

import { Sprite } from "@/components/art/sprite";
import { art } from "@/content/art";
import { CHAT_LIMITS } from "@/content/chat-copy";
import { ArrowRightIcon } from "./chat-icons";
import { openChat } from "./open-chat";

// The Ask Yuzu card's controls. All of them open the real panel; without JavaScript they are hidden (js-only) and
// the card says how to reach Sechan instead, so nothing on the page is a dead button.
export function AskButton({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => openChat()} aria-haspopup="dialog" className="chat-button js-only talk gap-3 pr-[1.375rem] pl-1.5">
      <span className="w-[42px] overflow-hidden rounded-full bg-paper">
        <Sprite src={art.yuzuFace.src} frames={art.yuzuFace.frames} mode="blink" alt="" />
      </span>
      {label}
    </button>
  );
}

type Props = {
  suggestions: { id: string; question: string }[];
  copy: { suggestions: string; inputLabel: string; placeholder: string; send: string; privacy: string };
};

export function AskForm({ suggestions, copy }: Props) {
  const id = useId();
  const [question, setQuestion] = useState("");

  return (
    <div className="js-only flex flex-col gap-3">
      <ul aria-label={copy.suggestions} className="flex flex-wrap gap-1.5">
        {suggestions.map((item) => (
          <li key={item.id}>
            <button type="button" onClick={() => openChat({ faqId: item.id })} aria-haspopup="dialog" className="chat-chip">
              {item.question}
            </button>
          </li>
        ))}
      </ul>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const text = question.trim();
          // Too short to be a question: the panel still opens, ready to type in.
          openChat(text.length < CHAT_LIMITS.questionMin ? {} : { question: text });
          setQuestion("");
        }}
        className="chat-field"
      >
        <label htmlFor={id} className="sr-only">
          {copy.inputLabel}
        </label>
        <input
          id={id}
          type="text"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          maxLength={CHAT_LIMITS.questionMax}
          placeholder={copy.placeholder}
          autoComplete="off"
          enterKeyHint="send"
          className="chat-input"
        />
        <button type="submit" aria-label={copy.send} title={copy.send} className="chat-send">
          <ArrowRightIcon className="size-[1.125rem]" />
        </button>
      </form>
      <p className="px-2 text-xs leading-snug text-muted">{copy.privacy}</p>
    </div>
  );
}
