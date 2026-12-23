import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Footer } from "@/components/sections/footer";
import { findCaseStudy } from "@/components/work/case-order";
import { CaseHeader, CaseStudy, CaseStudyFallback } from "@/components/work/case-study";
import { contact, profile, projects } from "@/content/portfolio";
import { testimonials } from "@/content/testimonials";
import { mailtoHref } from "@/lib/mailto";
import { quoteForProject, showTestimonials } from "@/lib/testimonials";

// One static page per project (A-021): cards and More work rows link here, and the address names the slug (AC-096).
export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = findCaseStudy(projects, slug)?.project;
  if (!project) return {};
  const title = `${project.title} | ${profile.name}`;
  return {
    title,
    description: project.summary,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: { title, description: project.summary, url: `/work/${project.slug}`, siteName: profile.name, type: "article" },
  };
}

async function CaseContent({ params }: Pick<PageProps<"/work/[slug]">, "params">) {
  const { slug } = await params;
  const found = findCaseStudy(projects, slug);
  if (!found) notFound();
  // Filtered here, on the server, so entries still waiting for approval never reach the page (BR-008).
  const quote = quoteForProject(showTestimonials(testimonials), found.project.slug);
  return <CaseStudy project={found.project} next={found.next} quote={quote} />;
}

// The header and footer do not depend on the slug, so they form the shell every case study shares; only the
// project itself reads the URL, behind Suspense, which keeps navigation between case studies instant.
export default function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const mailto = profile.email ? mailtoHref(profile.email, contact.subject, contact.body) : null;

  return (
    <>
      <a href="#main" className="sr-only z-[95] rounded-full bg-yellow px-5 py-3 font-semibold text-ink focus:not-sr-only focus:fixed focus:top-4 focus:left-4">
        Skip to content
      </a>
      <CaseHeader />
      <main id="main" tabIndex={-1}>
        <Suspense fallback={<CaseStudyFallback />}>
          <CaseContent params={params} />
        </Suspense>
      </main>
      <Footer mailto={mailto} home={false} />
    </>
  );
}
