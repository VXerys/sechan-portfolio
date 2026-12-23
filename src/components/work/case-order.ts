import type { Project } from "@/content/portfolio";

// Case studies are static pages at /work/<slug> (A-021), so cards, rows and the next link all build the address here.
export function caseStudyHref(slug: string) {
  return `/work/${slug}`;
}

// The next project wraps to the first, so the last case study still leads somewhere instead of ending in a dead end.
export function findCaseStudy(projects: Project[], slug: string): { project: Project; next: Project } | null {
  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1) return null;
  return { project: projects[index], next: projects[(index + 1) % projects.length] };
}
