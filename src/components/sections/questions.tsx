import { PlusMinus } from "@/components/art/icons";
import { Note } from "@/components/art/note";
import { Sprite } from "@/components/art/sprite";
import { Scene } from "@/components/motion/scene";
import { art } from "@/content/art";
import { pageQuestions } from "@/content/faq";
import { notes } from "@/content/portfolio";

// Before you ask (FR-056): six questions as native disclosure widgets. details/summary needs no JavaScript, exposes the
// expanded state to assistive technology, and the shared name keeps one answer open at a time (AC-141). The grey cat
// naps on her phone beside them, peeking now and then (AC-148).
export function Questions() {
  return (
    <Scene id="questions" aria-labelledby="questions-title" tabIndex={-1} className="scroll-mt-6 px-3.5 pt-10 pb-20 md:px-7 md:pb-40">
      <div className="mx-auto flex max-w-[1384px] flex-col lg:flex-row lg:items-start lg:gap-14">
        <div className="relative flex flex-col gap-4 md:gap-[22px] lg:flex-[1_1_420px]">
          <p data-rise className="label">
            Questions
          </p>
          <h2 id="questions-title" data-words className="display text-[3.625rem] leading-[0.84] md:text-[clamp(4rem,8.4vw,8.75rem)]">
            Before{" "}
            <br />
            you ask
          </h2>
          {/* Phones: she naps on top of the first question, as in the canvas; wide screens: under the heading. */}
          <div className="relative -mt-2 w-[176px] self-end min-[360px]:-mt-[72px] min-[360px]:w-[196px] md:mt-0 md:w-[300px] lg:mt-8 lg:w-[min(100%,440px)] lg:self-start">
            <Sprite src={art.greyNap.src} frames={3} mode="nap" alt={art.greyNap.alt} boil />
            <Note className="zzz absolute top-[18%] left-[min(64%,300px)] text-[1.5rem] text-orange-text md:text-[2.375rem]" tilt={-8}>
              z z z
            </Note>
            <Note tilt={6} className="absolute -top-2.5 right-0 hidden md:block">
              {notes.nap}
            </Note>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-2.5 md:gap-3 lg:flex-[999_1_620px]">
          {pageQuestions.map((item, index) => (
            <details key={item.question} name="faq" open={index === 0} data-rise className="faq group rounded-[28px] bg-oat open:bg-paper md:rounded-2xl">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 pr-3.5 pl-[22px] text-[1.0625rem] font-medium md:py-[22px] md:pr-[22px] md:pl-[34px] md:text-[1.3125rem] [&::-webkit-details-marker]:hidden">
                {item.question}
                <span className="arrow h-10 w-10 bg-paper group-open:bg-orange md:h-11 md:w-11">
                  <span className="group-open:hidden">
                    <PlusMinus open={false} />
                  </span>
                  <span className="hidden group-open:inline">
                    <PlusMinus open />
                  </span>
                </span>
              </summary>
              <p className="faq-answer max-w-[720px] px-[22px] pb-6 text-base leading-[1.55] md:px-[34px] md:pb-7 md:text-lg">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </Scene>
  );
}
