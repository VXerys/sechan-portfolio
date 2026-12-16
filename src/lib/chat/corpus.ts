import { faq } from "../../content/faq.ts";
import { listingCopy } from "../../content/listing-copy.ts";
import {
  achievements,
  contact,
  education,
  experience,
  profile,
  program,
  projects,
  skills,
} from "../../content/portfolio.ts";
import type { Testimonial } from "../../content/testimonials.ts";
import { showTestimonials } from "../testimonials.ts";
import { projectAliases } from "./aliases.ts";

// One retrievable unit of site content. `group` ties a project's documents together so a deep-dive question
// gets the problem, the build and the result in one prompt.
export type ChatDoc = {
  id: string;
  label: string;
  href: string;
  title: string;
  text: string;
  aliases: string[];
  group: string | null;
};

const SECTION_LABELS: Record<string, string> = {
  "#about": "About",
  "#work": "Work",
  "#experience": "Experience",
  "#capabilities": "Toolkit",
  "#contact": "Contact",
  "#testimonials": "Testimonials",
};

const MAX_TEXT = 1400;

function clip(text: string): string {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length <= MAX_TEXT ? flat : `${flat.slice(0, MAX_TEXT - 1)}…`;
}

// Markdown links become "label (url)" so the model sees the URL it may repeat.
export function plainText(markdown: string): string {
  return markdown.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, "$1 ($2)").replace(/\*\*/g, "");
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function links(items: { label: string; href: string }[]): string {
  return items.map((item) => `${item.label}: ${item.href}`).join("; ");
}

export function buildCorpus(approvedTestimonials: Testimonial[] = []): ChatDoc[] {
  const docs: ChatDoc[] = [];
  const add = (doc: Omit<ChatDoc, "text"> & { text: string }) => docs.push({ ...doc, text: clip(doc.text) });

  add({
    id: "profile",
    label: SECTION_LABELS["#about"],
    href: "#about",
    title: `${profile.name}, ${profile.role}`,
    text: `${profile.name} (goes by ${profile.shortName}) is a ${profile.role}. ${profile.headline} ${profile.intro} Based in ${profile.location}. Availability: ${profile.availability}`,
    aliases: ["profile", "who is sechan", "siapa sechan", "about him", "introduction", "perkenalan", "availability", "positioning"],
    group: null,
  });
  add({
    id: "about",
    label: SECTION_LABELS["#about"],
    href: "#about",
    title: "About Sechan",
    text: profile.about.join(" "),
    aliases: ["profile", "background", "how he works", "cara kerja", "marketiv", "mangcoding", "asah", "university"],
    group: null,
  });
  add({
    id: "contact",
    label: SECTION_LABELS["#contact"],
    href: "#contact",
    title: "Contact Sechan",
    text: `Email: ${profile.email}. ${links(profile.links)}. "${contact.ctaLabel}": email him with the project or role, the timeline and, optionally, a budget range. ${contact.hiringLabel}. Visitors can also leave Sechan a message in this chat.`,
    aliases: ["contact", "email", "linkedin", "github", "reach", "hubungi", "kontak", "message", "pesan"],
    group: null,
  });

  for (const project of projects) {
    const listing = listingCopy[project.slug];
    const outcomes = project.outcomes.length > 0 ? project.outcomes.join("; ") : "none stated on the site";
    const screens = listing ? ` Screens shown on the site: ${listing.captions.join("; ")}.` : "";
    const aliases = projectAliases[project.slug] ?? [];
    add({
      id: `project:${project.slug}`,
      label: project.title,
      href: `#${project.slug}`,
      title: `${project.title}: ${project.category}`,
      text: `${project.title} (${project.category}, ${project.year}). Client: ${project.client ?? "Sechan's own project"}. Sechan's role: ${project.role}. ${project.summary} Problem: ${project.problem} Verified outcomes: ${outcomes}. Status: ${project.status}.${project.links.length > 0 ? ` Links: ${links(project.links)}.` : ""}${screens}`,
      aliases,
      group: project.slug,
    });
    add({
      id: `project:${project.slug}:build`,
      label: project.title,
      href: `#${project.slug}`,
      title: `${project.title}: what Sechan built`,
      text: `What Sechan built on ${project.title}: ${project.contribution.join(" ")} Stack: ${project.stack.join(", ")}.`,
      aliases,
      group: project.slug,
    });
  }

  for (const job of experience) {
    add({
      id: `experience:${slugify(job.company)}`,
      label: SECTION_LABELS["#experience"],
      href: "#experience",
      title: `${job.role} at ${job.company}`,
      text: `${job.role} at ${job.company}${job.legalName ? ` (legal name ${job.legalName})` : ""}, ${job.period}. ${job.points.join(" ")}`,
      aliases: ["experience", "pengalaman", "job", "career", job.company],
      group: null,
    });
  }

  add({
    id: "program",
    label: SECTION_LABELS["#experience"],
    href: "#experience",
    title: program.name,
    text: `${program.name}, ${program.path}. Role: ${program.role}. Period: ${program.period}. Status: ${program.status}.`,
    aliases: ["asah", "dicoding", "goto", "bootcamp", "program", "ai engineer", "independent study", "studi independen"],
    group: null,
  });

  const studied = education.projects
    .map((item) => {
      const project = projects.find((entry) => entry.slug === item.slug);
      return project ? `${project.title}${item.context ? ` (${item.context})` : ""}` : null;
    })
    .filter(Boolean)
    .join(", ");
  add({
    id: "education",
    label: SECTION_LABELS["#experience"],
    href: "#experience",
    title: `${education.degree}, ${education.institution}`,
    text: `${education.degree} at ${education.institution}, ${education.period}, GPA ${education.gpa}/4.00. ${education.projectsLabel}: ${studied}.`,
    aliases: ["education", "university", "nusa putra", "degree", "gpa", "ipk", "kuliah", "graduate", "lulus"],
    group: null,
  });

  achievements.forEach((item, index) => {
    add({
      id: `achievement:${index + 1}`,
      label: SECTION_LABELS["#capabilities"],
      href: "#capabilities",
      title: item.title,
      text: `${item.title}. Issued by ${item.issuer}, ${item.year}.${item.note ? ` ${item.note}` : ""}`,
      aliases: ["award", "achievement", "certificate", "proof", "penghargaan", "prestasi"],
      group: null,
    });
  });

  for (const group of skills) {
    add({
      id: `skills:${slugify(group.group)}`,
      label: SECTION_LABELS["#capabilities"],
      href: "#capabilities",
      title: `${group.group} skills`,
      text: `${group.group} skills: ${group.items.join(", ")}.`,
      aliases: ["skills", "stack", "tools", "keahlian", group.group],
      group: null,
    });
  }

  for (const item of faq) {
    add({
      id: `faq:${item.id}`,
      label: SECTION_LABELS[item.anchor] ?? "FAQ",
      href: item.anchor,
      title: item.question.en,
      text: `Question: ${item.question.en} Answer approved by Sechan: ${plainText(item.answer.en)}`,
      aliases: [item.question.id, ...item.aliases],
      group: null,
    });
  }

  for (const view of showTestimonials(approvedTestimonials)) {
    add({
      id: `testimonial:${view.key}`,
      label: SECTION_LABELS["#testimonials"],
      href: "#testimonials",
      title: `Testimonial from ${view.person}`,
      text: `${view.person}${view.detail ? `, ${view.detail}` : ""}, said: "${view.text}"`,
      aliases: ["testimonial", "review", "client feedback", "testimoni", "ulasan"],
      group: view.projectSlug,
    });
  }

  return docs;
}

// Every URL and email the site itself shows; the output guard lets an answer repeat only these.
export function siteContacts(): { urls: string[]; emails: string[] } {
  const urls = new Set<string>();
  for (const link of profile.links) urls.add(link.href);
  for (const project of projects) for (const link of project.links) urls.add(link.href);
  for (const item of faq) for (const match of item.answer.en.matchAll(/\((https?:\/\/[^)\s]+)\)/g)) urls.add(match[1]);
  urls.add("https://www.sechanalfarisi.dev");
  return { urls: [...urls], emails: profile.email ? [profile.email] : [] };
}
