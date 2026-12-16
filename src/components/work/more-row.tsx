import Link from "next/link";

import { ArrowUpRight } from "@/components/art/icons";
import { caseStudyHref } from "@/components/work/case-order";
import type { Project } from "@/content/portfolio";

// A project outside the featured four (AC-095): the whole row is one link to its case study (AC-096). On phones the
// title takes the first line and the category, year and arrow share the second.
export function MoreRow({ project }: { project: Project }) {
  return (
    <Link
      href={caseStudyHref(project.slug)}
      prefetch
      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2.5 rounded-3xl bg-oat py-4 pr-3.5 pl-5 transition-colors duration-300 hover:bg-sand md:grid-cols-[minmax(0,1fr)_auto_auto] md:gap-x-3.5 md:py-[18px] md:pr-[18px] md:pl-8"
    >
      <span className="display col-span-2 text-[1.75rem] leading-none md:col-span-1 md:text-[clamp(1.75rem,2.7vw,2.375rem)]">{project.title}</span>
      <span className="flex min-w-0 flex-wrap items-center gap-x-3.5 gap-y-1.5">
        <span className="chip max-w-full bg-paper whitespace-normal">{project.category}</span>
        <span className="text-[0.9375rem] font-medium">{project.year}</span>
      </span>
      <span aria-hidden="true" className="arrow arrow-turn size-11">
        <ArrowUpRight size={18} />
      </span>
    </Link>
  );
}
