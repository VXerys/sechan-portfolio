import { Note, Scribble } from "@/components/art/note";
import { Scene } from "@/components/motion/scene";
import { MoreRow } from "@/components/work/more-row";
import { ProjectCard } from "@/components/work/project-card";
import { notes, sectionCopy, type Project } from "@/content/portfolio";
import { cx } from "@/lib/cx";
import type { TestimonialView } from "@/lib/testimonials";

// quotes stay in the props the page shell passes; the case study pages show them, the cards do not.
type Props = { projects: Project[]; quotes: TestimonialView[] };

// Selected work (FR-052): every project once, the featured ones as cards and the rest as More work rows (AC-095).
// Each card and row opens the project's static case study at /work/<slug> (AC-096, A-021).
export function Work({ projects }: Props) {
  const featured = projects.filter((project) => project.featured);
  const more = projects.filter((project) => !project.featured);

  return (
    <Scene id="work" aria-labelledby="work-title" tabIndex={-1} className="mx-auto max-w-[1384px] scroll-mt-6 px-3.5 pb-16 md:px-7 md:pb-[140px]">
      <div className="mb-6 flex flex-col gap-5 md:mb-14 md:flex-row md:flex-wrap md:items-end md:justify-between md:gap-6">
        <h2 id="work-title" data-words className="display text-[4rem] leading-[0.84] md:text-[clamp(4rem,10vw,10.5rem)]">
          Selected{" "}
          <br />
          work
        </h2>
        <div data-rise className="flex max-w-[380px] flex-col items-start gap-3 md:gap-[18px]">
          <p className="text-base leading-normal md:text-lg">{sectionCopy.work}</p>
          <span className="flex items-start gap-1 self-end pr-6 md:self-start md:pr-0">
            <Note tilt={-3} className="text-[1.625rem] md:text-[1.875rem]">
              {notes.work}
            </Note>
            <Scribble shape="downLeft" className="mt-5 w-10 text-ink md:w-12" />
          </span>
        </div>
      </div>

      <ul className="grid gap-[22px] md:grid-cols-2 md:items-start md:gap-x-7 md:gap-y-8">
        {featured.map((project, index) => (
          // The right column sits 64 px lower on wide screens, as on the canvas; translate leaves the grid rows alone.
          <li key={project.slug} data-rise className={cx(index % 2 === 1 && "md:translate-y-16")}>
            <ProjectCard project={project} index={index} />
          </li>
        ))}
      </ul>

      <div className="mt-12 flex flex-col gap-3 md:mt-28">
        <h3 data-rise className="label mb-2">
          More work
        </h3>
        <ul className="flex flex-col gap-2.5 md:gap-3">
          {more.map((project) => (
            <li key={project.slug} data-rise>
              <MoreRow project={project} />
            </li>
          ))}
        </ul>
      </div>
    </Scene>
  );
}
