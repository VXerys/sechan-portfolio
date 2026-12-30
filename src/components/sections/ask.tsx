import Image from "next/image";

import { Sprite } from "@/components/art/sprite";
import { AskButton, AskForm } from "@/components/chat/ask-controls";
import { ArrowRightIcon } from "@/components/chat/chat-icons";
import { Scene } from "@/components/motion/scene";
import { art } from "@/content/art";
import { askCopy, chatCopy, sectionLabels } from "@/content/chat-copy";
import { faq } from "@/content/faq";
import { profile } from "@/content/portfolio";
import { cx } from "@/lib/cx";

const entry = (id: string) => faq.filter((item) => item.id === id);

// Ask Yuzu (F-013, canvas Main2): an orange card with Yuzu waving from the top edge of a chat panel. The panel shows
// two approved FAQ answers word for word, so it reads the same without JavaScript; its chips and field open the real
// chat. The launcher steps aside while this card is on screen (data-launcher-yields). On wide screens Yuzu rises above
// the section itself, so a jump here stops early enough to show her.
export function Ask() {
  const copy = chatCopy.en;
  const sample = askCopy.sample.flatMap(({ id, lang }) => entry(id).map((item) => ({ id, lang, href: item.href, question: item.question[lang], answer: item.answer[lang] })));
  const suggestions = askCopy.suggestions.flatMap((id) => entry(id).map((item) => ({ id, question: item.question.en })));

  return (
    <Scene id="ask" aria-labelledby="ask-title" tabIndex={-1} className="scroll-mt-6 overflow-x-clip lg:scroll-mt-[150px] px-3.5 pb-20 md:px-7 md:pb-40 lg:pt-[70px]">
      <div data-launcher-yields className="mx-auto flex max-w-[1384px] flex-col gap-10 rounded-xl bg-orange px-5 pt-8 pb-5 md:rounded-4xl md:p-14 lg:flex-row lg:items-stretch lg:gap-12 lg:pl-16">
        <div className="flex min-w-0 flex-1 flex-col items-start gap-5 md:gap-6">
          <ul className="flex flex-wrap gap-2">
            {askCopy.chips.map((chip, index) => (
              <li key={chip} data-pop className={cx("chip font-semibold", index === 0 ? "bg-ink text-paper" : "bg-paper")}>
                {chip}
              </li>
            ))}
          </ul>
          <h2 id="ask-title" data-words className="display text-[3.375rem] md:text-[clamp(3.5rem,6vw,6.25rem)]">
            {askCopy.title[0]}{" "}
            <br />
            {askCopy.title[1]}
          </h2>
          <p data-rise className="max-w-[470px] text-base leading-normal md:text-lg">
            {askCopy.intro}
          </p>
          <ol className="mt-1 flex w-full max-w-[520px] flex-col gap-2.5">
            {askCopy.steps.map((step, index) => (
              <li key={step.lead} data-rise className="ask-step flex items-center gap-3.5 rounded-[30px] bg-paper p-2.5 pr-5 text-[0.9375rem] leading-snug md:text-base">
                <span aria-hidden="true" className="flex size-10 flex-none items-center justify-center rounded-sm bg-ink font-bold text-yellow">
                  {index + 1}
                </span>
                <span>
                  <b className="font-semibold">{step.lead}</b> {step.rest}
                </span>
              </li>
            ))}
          </ol>
          <div data-rise className="mt-auto pt-1">
            <AskButton label={copy.launcher} />
          </div>
        </div>

        <div data-rise className="ask-slot -mx-2.5 mt-[180px] flex max-w-[440px] flex-col self-stretch md:mx-0 md:mt-[240px] md:w-full md:self-center lg:mt-0 lg:w-[400px] lg:flex-none lg:self-auto">
          <div className="ask-card relative flex flex-1 flex-col gap-3 rounded-[30px] bg-paper p-3.5 shadow-[var(--shadow-chat)] md:rounded-2xl md:p-4">
            {/* No height of its own: the pop starts when the card's edge scrolls in, not when the ears do, and grows from
                that edge. The delay every pop has makes Yuzu the last to arrive. */}
            <div className="ask-seat absolute top-1.5 right-6 h-0 w-[136px] md:right-11 md:w-[190px] lg:right-24 lg:w-[210px]">
              <div data-pop className="relative h-0">
                <div className="absolute inset-x-0 bottom-0">
                  <Image src={art.yuzuSeat.src} alt={art.yuzuSeat.alt} unoptimized loading="lazy" className="boil block h-auto w-full" />
                  <span aria-hidden="true" className="chat-hello md:text-base">
                    {copy.hello}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 border-b-2 border-sand px-1 pb-3">
              <Sprite src={art.yuzuFace.src} frames={art.yuzuFace.frames} mode="blink" alt="" className="w-11 shrink-0" />
              <div>
                <h3 className="text-[1.0625rem] leading-tight font-semibold">
                  {copy.title}
                  <span className="sr-only">: {askCopy.sampleTitle}</span>
                </h3>
                <p className="mt-0.5 text-[0.8125rem] leading-tight text-muted">{copy.subtitle}</p>
              </div>
            </div>

            <ul className="flex flex-col gap-4 text-[0.9375rem] leading-[1.45]">
              {sample.map((item) => (
                <li key={item.id} lang={item.lang} className="flex flex-col gap-2.5">
                  <p className="chat-bubble chat-bubble-user">
                    <span className="sr-only">{chatCopy[item.lang].you}: </span>
                    {item.question}
                  </p>
                  <div className="flex max-w-[92%] flex-col items-start gap-2">
                    <p className="chat-bubble chat-bubble-bot">
                      <span className="sr-only">{chatCopy[item.lang].yuzu}: </span>
                      {item.answer}
                    </p>
                    <a href={item.href.slice(1)} lang="en" className="chat-source">
                      {sectionLabels[item.href]}
                      <ArrowRightIcon className="size-3" />
                    </a>
                  </div>
                </li>
              ))}
            </ul>

            <AskForm suggestions={suggestions} copy={{ suggestions: copy.suggestions, inputLabel: copy.inputLabel, placeholder: copy.placeholder, send: copy.send, privacy: copy.privacy }} />
            <p className="no-js-only px-2 text-[0.9375rem] leading-snug text-muted">
              {askCopy.noScript}{" "}
              {profile.email && (
                <a href={`mailto:${profile.email}`} className="font-semibold text-ink underline underline-offset-2">
                  {profile.email}
                </a>
              )}
            </p>
          </div>
        </div>
      </div>
    </Scene>
  );
}
