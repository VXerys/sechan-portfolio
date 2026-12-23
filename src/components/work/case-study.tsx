import Link from "next/link";
import type { ReactNode } from "react";

import { ArrowUpRight } from "@/components/art/icons";
import { Sticker } from "@/components/art/sticker";
import { Scene } from "@/components/motion/scene";
import { ProjectMedia } from "@/components/sections/project-media";
import { ProjectQuote } from "@/components/sections/project-quote";
import { caseStudyHref } from "@/components/work/case-order";
import type { Project } from "@/content/portfolio";
import { cx } from "@/lib/cx";
import type { TestimonialView } from "@/lib/testimonials";

const pad = (n: number) => String(n).padStart(2, "0");

// The case study pages have no hero header, so this one only leads home and back to the work list.
// id="top" gives the footer's back-to-top link the same target it has on the home page.
export function CaseHeader() {
  return (
    <header id="top" className="mx-auto flex max-w-[1384px] items-center justify-between gap-4 px-3.5 pt-3.5 md:px-7 md:pt-6">
      <Link href="/" aria-label="Sechan Alfarisi, home" className="wordmark text-[1.75rem] leading-none text-orange-text md:text-[2.375rem]">
        Sechan
      </Link>
      <Link href="/#work" className="pill group min-h-11 gap-2.5 pl-1.5 md:min-h-12">
        <span aria-hidden="true" className="arrow size-9 transition-transform duration-300 group-hover:-translate-x-0.5 md:size-10">
          <span className="inline-flex -rotate-135">
            <ArrowUpRight size={16} />
          </span>
        </span>
        Back to work
      </Link>
    </header>
  );
}

function Panel({ id, title, tone = "paper", className, children }: { id: string; title: string; tone?: "paper" | "espresso" | "oat"; className?: string; children: ReactNode }) {
  return (
    <section
      data-rise
      aria-labelledby={id}
      className={cx(
        "rounded-xl p-6 md:rounded-3xl md:p-10",
        tone === "paper" && "bg-paper",
        tone === "oat" && "bg-oat",
        tone === "espresso" && "bg-espresso text-paper",
        className,
      )}
    >
      <h2 id={id} className={cx("display text-[2.25rem] md:text-[3rem]", tone === "espresso" && "text-yellow")}>
        {title}
      </h2>
      {children}
    </section>
  );
}

// Every known slug is prerendered, so this only shows while a client navigation streams the project in. It holds
// the opening's height, so the footer does not jump when the content lands.
export function CaseStudyFallback() {
  return (
    <div aria-busy="true" className="mx-auto max-w-[1384px] px-3.5 pt-10 pb-16 md:px-7 md:pt-16 md:pb-28">
      <p className="label text-muted">Loading case study</p>
      <div className="mt-4 h-[clamp(22rem,70vh,44rem)] rounded-xl bg-paper md:mt-5 md:rounded-4xl" />
    </div>
  );
}

type Props = { project: Project; next: Project; quote: TestimonialView | null };

// One project's case study (AC-096): who, when and what in the opening, the media with its listing strip, then the
// problem, the work, the stack, verified outcomes only, an approved quote when one exists, and the next project.
export function CaseStudy({ project, next, quote }: Props) {
  const facts = [
    { term: "Role", value: project.role },
    ...(project.client ? [{ term: "Client", value: project.client }] : []),
    { term: "Year", value: project.year },
    { term: "Status", value: project.status },
  ];
  const sticker = project.card?.sticker;

  return (
    <Scene as="article" aria-labelledby="case-title" className="mx-auto max-w-[1384px] px-3.5 pt-10 pb-16 md:px-7 md:pt-16 md:pb-28">
      {/* The opening is above the fold and the page's largest text, so it paints as is, with no entrance. */}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:items-end lg:gap-14">
        <div>
          <p className="label">{project.category}</p>
          <h1 id="case-title" className="display mt-4 text-[3.25rem] break-words text-orange-text md:mt-5 md:text-[clamp(4.5rem,9vw,9.5rem)]">
            {project.title}
          </h1>
          <p className="mt-6 max-w-[40rem] text-lg leading-normal md:mt-8 md:text-[1.3125rem]">{project.summary}</p>
          {project.links.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2 md:mt-8">
              {project.links.map((link, index) => (
                <li key={link.href}>
                  <a href={link.href} target="_blank" rel="noopener noreferrer" className={cx(index === 0 ? "talk" : "pill min-h-[3.25rem]")}>
                    {link.label}
                    <span className={cx("arrow-turn", index === 0 ? "arrow" : "inline-flex transition-transform duration-300")}>
                      <ArrowUpRight size={16} />
                    </span>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <dl className="grid grid-cols-2 gap-x-5 gap-y-5 rounded-xl bg-paper p-6 md:rounded-3xl md:p-8">
          {facts.map((fact) => (
            <div key={fact.term} className={cx(fact.term === "Role" && "col-span-2")}>
              <dt className="label text-muted">{fact.term}</dt>
              <dd className="mt-1.5 text-base leading-snug font-medium md:text-[1.0625rem]">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div data-rise className="relative mt-10 rounded-xl bg-paper p-2.5 md:mt-16 md:rounded-4xl md:p-3.5">
        <ProjectMedia project={project} />
        {sticker && (
          <Sticker tone={sticker.tone} tilt={4} className="pointer-events-none -top-4 right-5 z-10 text-[0.9375rem] md:-top-5 md:right-10 md:text-base">
            {sticker.text}
          </Sticker>
        )}
      </div>

      {/* Phones read problem, work, stack, outcomes in order; from 1024 px the work list takes the right column and the
          spare 1fr row soaks up its extra height, so the left panels stay stacked without gaps. */}
      <div className="mt-4 grid gap-4 md:mt-6 md:gap-6 lg:grid-cols-12 lg:grid-rows-[auto_auto_auto_1fr]">
        <Panel id="problem-title" title="The problem" className="lg:col-span-5 lg:row-start-1 lg:self-start">
          <p className="mt-5 text-lg leading-relaxed md:mt-6 md:text-[1.3125rem]">{project.problem}</p>
        </Panel>

        <Panel id="built-title" title="What I built" className="lg:col-span-7 lg:col-start-6 lg:row-span-4 lg:row-start-1">
          <ol className="mt-6 flex flex-col gap-5 md:mt-8">
            {project.contribution.map((item, index) => (
              <li key={item} className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-start gap-4">
                <span aria-hidden="true" className="flex size-10 items-center justify-center rounded-full bg-sand text-sm font-semibold">
                  {pad(index + 1)}
                </span>
                <span className="pt-2 text-base leading-relaxed md:text-[1.0625rem]">{item}</span>
              </li>
            ))}
          </ol>
        </Panel>

        <Panel id="stack-title" title="Stack" className="lg:col-span-5 lg:row-start-2 lg:self-start">
          <ul className="mt-5 flex flex-wrap gap-2 md:mt-6">
            {project.stack.map((tool) => (
              <li key={tool} className="chip">
                {tool}
              </li>
            ))}
          </ul>
        </Panel>

        {project.outcomes.length > 0 && (
          <Panel id="outcomes-title" title="Outcomes" tone="espresso" className="lg:col-span-5 lg:row-start-3 lg:self-start">
            <ul className="mt-5 flex flex-col gap-3 md:mt-6">
              {project.outcomes.map((outcome) => (
                <li key={outcome} className="grid grid-cols-[0.75rem_minmax(0,1fr)] items-start gap-3 text-base leading-snug text-warm md:text-[1.0625rem]">
                  <span aria-hidden="true" className="mt-1.5 size-3 rounded-full bg-orange" />
                  {outcome}
                </li>
              ))}
            </ul>
          </Panel>
        )}
      </div>

      {quote && (
        <Panel id="quote-title" title="In their words" tone="oat" className="mt-4 md:mt-6">
          <ProjectQuote quote={quote} className="mt-6 max-w-[56rem] md:mt-8" />
        </Panel>
      )}

      <nav data-rise aria-label="Next project" className="mt-4 md:mt-6">
        <Link
          href={caseStudyHref(next.slug)}
          prefetch
          className="group flex flex-col gap-6 rounded-xl bg-paper p-6 transition-colors duration-300 hover:bg-sand md:flex-row md:items-end md:justify-between md:rounded-4xl md:p-10"
        >
          <span className="flex min-w-0 flex-col gap-4">
            <span className="label text-muted">Next project</span>
            <span className="display text-[2.75rem] break-words text-orange-text md:text-[clamp(3.5rem,7vw,7rem)]">{next.title}</span>
            <span className="flex flex-wrap gap-2">
              <span className="chip">{next.category}</span>
              <span className="chip">{next.year}</span>
            </span>
          </span>
          <span aria-hidden="true" className="arrow arrow-turn size-16 self-end md:size-20">
            <ArrowUpRight size={28} />
          </span>
        </Link>
      </nav>
    </Scene>
  );
}
