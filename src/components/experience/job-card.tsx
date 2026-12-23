import { Note } from "@/components/art/note";
import { Sprite } from "@/components/art/sprite";
import { art } from "@/content/art";
import { notes, type Experience } from "@/content/portfolio";
import { cx } from "@/lib/cx";

type Seat = "phone" | "desktop";
export type JobLook = { card: string; stat: string; line: string; tilt: string; seat?: Seat };

// Canvas colours and tilts, in the order of `experience`: Marketiv, Mangcoding, Freelance. Sechan sits on Freelance
// in the three-column row and on Marketiv, the first card, once the cards stack (AC-099).
export const JOB_LOOKS: JobLook[] = [
  { card: "bg-orange", stat: "bg-paper", line: "text-ink", tilt: "-rotate-[1.5deg] lg:-rotate-2", seat: "phone" },
  { card: "bg-yellow", stat: "bg-paper", line: "text-ink-soft", tilt: "rotate-[1.2deg] lg:rotate-[1.5deg]" },
  { card: "bg-paper", stat: "bg-sand", line: "text-ink-soft", tilt: "-rotate-1", seat: "desktop" },
];

// Illustrated Sechan seated on the card's top edge. The art has no transparent rows at its bottom, so a box that
// ends exactly at the edge puts his lowest drawn pixel on it; living inside the card, he tilts with it (BR-021).
function SeatedSechan({ at }: { at: Seat }) {
  return (
    <div
      data-seat={at}
      className={cx(
        "pointer-events-none absolute bottom-full",
        at === "phone" ? "left-1/2 w-[280px] -translate-x-1/2 md:w-[340px] lg:hidden" : "right-[18px] hidden w-[clamp(300px,27vw,390px)] lg:block",
      )}
    >
      <Sprite src={art.sechanSeat.src} frames={art.sechanSeat.frames} mode="still" alt={art.sechanSeat.alt} />
      {at === "desktop" && (
        <Note tilt={-7} className="absolute top-4 -left-[120px] text-yellow xl:top-16 xl:-left-[150px]">
          {notes.workday}
        </Note>
      )}
    </div>
  );
}

// One job: period, company, role and line, then the stat that restates a point from the content (AC-098).
export function JobCard({ job, look }: { job: Experience; look: JobLook }) {
  const line = [job.legalName, job.line].filter(Boolean).join(" · ");
  return (
    <li data-rise className={cx("relative flex flex-col gap-3.5 rounded-xl p-5 pb-5.5 text-ink shadow-lift lg:gap-5.5 lg:rounded-3xl lg:p-7 lg:pb-7.5", look.card, look.tilt)}>
      {look.seat && <SeatedSechan at={look.seat} />}
      <p className="inline-flex min-h-7 items-center self-start rounded-full bg-espresso px-3 text-xs font-semibold whitespace-nowrap text-paper lg:min-h-[34px] lg:px-3.5 lg:text-[0.8125rem]">
        {job.period}
      </p>
      <div className="flex flex-col gap-1 lg:gap-2">
        <h3 className="display text-[2.625rem] leading-[0.9] tracking-normal md:text-[3.25rem] lg:text-[clamp(2.75rem,4.2vw,3.75rem)] lg:leading-[0.86]">{job.company}</h3>
        <p className="text-[0.9375rem] leading-[1.3] font-semibold lg:text-[1.0625rem]">{job.role}</p>
        <p className={cx("text-sm leading-[1.4] lg:text-[0.9375rem]", look.line)}>{line}</p>
      </div>
      <p className={cx("mt-auto flex items-center gap-3 rounded-lg px-4 py-3.5 lg:mt-0 lg:flex-1 lg:flex-col lg:items-start lg:gap-1.5 lg:rounded-[30px] lg:px-5.5 lg:pt-5 lg:pb-5.5", look.stat)}>
        <span className="display flex-none text-[3.25rem] leading-[0.8] tracking-normal text-orange-text md:text-[4rem] lg:text-[clamp(3.75rem,5.8vw,5.25rem)]">{job.stat.value}</span>
        <span className="text-[0.8125rem] leading-[1.35] lg:text-[0.9375rem] lg:leading-[1.4]">{job.stat.text}</span>
      </p>
    </li>
  );
}
