import type { ReactNode } from "react";

import { Sprite } from "@/components/art/sprite";
import { JOB_LOOKS, JobCard } from "@/components/experience/job-card";
import { Sheet } from "@/components/experience/sheet";
import { Scene } from "@/components/motion/scene";
import { art } from "@/content/art";
import { education, experience, program, sectionCopy } from "@/content/portfolio";
import { cx } from "@/lib/cx";

function AlsoPill({ period, tone, children }: { period: string; tone: string; children: ReactNode }) {
  return (
    <li className="flex flex-col items-start gap-2.5 rounded-3xl bg-raised px-4.5 py-3.5 text-sm leading-[1.45] md:min-h-16 md:flex-row md:items-center md:gap-3.5 md:rounded-full md:py-2 md:pr-7 md:pl-3 md:text-[1.0625rem] md:leading-[1.3]">
      <span className={cx("inline-flex min-h-8 flex-none items-center rounded-full px-3.5 text-[0.8125rem] font-semibold whitespace-nowrap text-ink md:min-h-10", tone)}>{period}</span>
      <span>{children}</span>
    </li>
  );
}

// Experience (FR-054): an espresso sheet over the cream page with the grey cat walking its top edge, three job cards
// with their stats, and the programme and degree as Also pills (AC-098, AC-099).
export function Experience() {
  // The programme name leads with "Asah 2026", which the pill sets in bold like the canvas.
  const programLead = program.name.split(" ").slice(0, 2).join(" ");

  return (
    <Scene id="experience" aria-labelledby="experience-title" tabIndex={-1} className="relative scroll-mt-6 overflow-x-clip">
      <Sheet className="relative rounded-t-3xl bg-espresso px-3.5 pt-[52px] pb-16 text-paper md:rounded-t-sheet md:px-7 md:pt-[100px] md:pb-[140px]">
        {/* The walk strip keeps three empty rows under the paws; the nudge puts them on the edge. She repeats the hero's cat, so she is decorative here. */}
        <div data-edge-walk aria-hidden="true" className="pointer-events-none absolute bottom-full left-[22px] w-[150px] md:left-[8%] md:w-[220px] lg:w-[280px]">
          <Sprite src={art.greyWalk.src} frames={art.greyWalk.frames} alt="" late boil className="translate-y-[0.9%]" />
        </div>

        <div className="mx-auto flex max-w-[1320px] flex-col">
          <div className="flex flex-col items-start gap-4.5 lg:gap-6">
            <p data-rise className="label text-yellow">
              Experience
            </p>
            <h2 id="experience-title" data-words className="display text-[3.75rem] leading-[0.84] md:text-[clamp(4.5rem,9.6vw,9.75rem)] md:leading-[0.82]">
              Where I&apos;ve{" "}
              <br />
              <span className="text-yellow">shipped</span>
            </h2>
            <p data-rise className="max-w-[470px] text-base leading-normal text-warm md:text-[1.1875rem]">
              {sectionCopy.experience}
            </p>
          </div>

          {/* Phones reserve the seated Sechan's height above the first card; the three-column row seats him on the last one, beside the heading. */}
          <ol className="mt-6 grid grid-cols-1 gap-[18px] pt-[302px] md:mt-10 md:gap-7 md:pt-[366px] lg:order-2 lg:mt-16 lg:grid-cols-3 lg:pt-0">
            {experience.map((job, index) => (
              <JobCard key={job.company} job={job} look={JOB_LOOKS[index % JOB_LOOKS.length]} />
            ))}
          </ol>

          {/* After the jobs in reading order; on wide screens it moves up under the heading, clear of the seated Sechan. */}
          <div data-rise className="mt-7 flex flex-col items-start gap-2.5 lg:order-1 lg:mt-8 lg:max-w-[min(62%,52rem)]">
            <h3 className="label text-yellow">Also</h3>
            <ul className="flex w-full flex-col gap-2.5 md:w-auto md:items-start">
              <AlsoPill period={program.period} tone="bg-yellow">
                <b className="font-semibold">{programLead}</b>
                {program.name.slice(programLead.length)} · {program.path}
              </AlsoPill>
              <AlsoPill period={education.period} tone="bg-paper">
                <b className="font-semibold">{education.institution}</b> · {education.degree} · GPA {education.gpa}
              </AlsoPill>
            </ul>
          </div>
        </div>
      </Sheet>
    </Scene>
  );
}
