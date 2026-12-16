import Image, { type StaticImageData } from "next/image";
import Link from "next/link";

import { ArrowUpRight } from "@/components/art/icons";
import { Sticker } from "@/components/art/sticker";
import { caseStudyHref } from "@/components/work/case-order";
import { ProjectPlaceholder } from "@/components/work/project-placeholder";
import { listings } from "@/content/listings";
import { projectMedia } from "@/content/media";
import type { Project } from "@/content/portfolio";
import { cx } from "@/lib/cx";

// Canvas: stickers lean out of the right corner on the left column and the left corner on the right column.
const STICKER_SPOT = ["right-[18px] md:right-[30px]", "left-[18px] md:left-[30px]"];
const TILTS = [6, -5, 4, -4];

// The clinic's listing cover is a headline that 16:10 would cut, so its card shows the cash book screen from the
// bottom, as on the canvas. Other cards use the case study's own cover, held left on phones where 4:3 crops the sides.
function preview(project: Project): { src: StaticImageData; fit: string } | null {
  const slide = project.slug === "clinic-information-system" ? listings[project.slug]?.slides[0] : undefined;
  if (slide) return { src: slide.src, fit: "object-[50%_100%]" };
  const media = projectMedia[project.slug];
  return media ? { src: media.src, fit: "object-left md:object-center" } : null;
}

// One featured project (AC-095). The title is the card's only link; its overlay stretches over the whole card, so a
// click anywhere opens the case study while a screen reader hears one link with the project's name (AC-096).
export function ProjectCard({ project, index }: { project: Project; index: number }) {
  const image = preview(project);
  const chips = project.card?.chips ?? [project.category];
  const sticker = project.card?.sticker;

  return (
    <article
      className={cx(
        "group relative flex flex-col gap-4 rounded-xl bg-paper px-2.5 pt-2.5 pb-5 md:gap-[18px] md:rounded-3xl md:px-3.5 md:pt-3.5 md:pb-[22px]",
        "transition-[translate,box-shadow] duration-500 ease-[var(--ease-settle)] hover:-translate-y-1.5 hover:shadow-card",
        "has-[a:focus-visible]:-translate-y-1.5 has-[a:focus-visible]:shadow-[0_0_0_6px_var(--color-yellow)] has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-offset-3 has-[a:focus-visible]:outline-ink",
      )}
    >
      {/* The title link names the card, so the preview is decorative; the case study carries the described media. */}
      <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-oat md:aspect-[16/10] md:rounded-xl">
        {image ? (
          <Image
            src={image.src}
            alt=""
            fill
            sizes="(min-width: 1440px) 680px, (min-width: 768px) 48vw, 100vw"
            placeholder="blur"
            className={cx("object-cover transition-transform duration-700 ease-[var(--ease-settle)] group-hover:scale-[1.04]", image.fit)}
          />
        ) : (
          <ProjectPlaceholder project={project} />
        )}
      </div>

      {/* Below 1024 px the arrow sits beside the title so the chips get the full width; from 1024 px it sits beside both. */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2.5 px-2 md:gap-x-4 md:gap-y-3 md:px-3 lg:items-end">
        <h3 className="display text-[2.5rem] text-orange-text md:text-[clamp(2.5rem,3.9vw,3.5rem)]">
          <Link
            href={caseStudyHref(project.slug)}
            prefetch
            className="after:absolute after:inset-0 after:rounded-xl focus-visible:shadow-none focus-visible:outline-none md:after:rounded-3xl"
          >
            {project.card?.title ?? project.title}
          </Link>
        </h3>
        <span
          aria-hidden="true"
          className="arrow size-[52px] transition-transform duration-300 group-hover:rotate-45 group-has-[a:focus-visible]:rotate-45 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:size-16"
        >
          <ArrowUpRight size={22} />
        </span>
        <ul className="col-span-2 flex flex-wrap gap-1.5 md:gap-2 lg:col-span-1">
          {chips.map((chip, chipIndex) => (
            // Phones keep the two chips the canvas shows; the category returns from 768 px.
            <li key={chip} className={cx("chip whitespace-normal", chipIndex === 0 && chips.length > 2 && "hidden md:inline-flex")}>
              {chip}
            </li>
          ))}
        </ul>
      </div>

      {sticker && (
        <Sticker tone={sticker.tone} tilt={TILTS[index % TILTS.length]} className={cx("pointer-events-none -top-3.5 text-[0.9375rem] md:-top-5 md:text-base", STICKER_SPOT[index % 2])}>
          {sticker.text}
        </Sticker>
      )}
    </article>
  );
}
