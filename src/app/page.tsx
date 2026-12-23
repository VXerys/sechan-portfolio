import { Intro } from "@/components/motion/intro";
import { About } from "@/components/sections/about";
import { Ask } from "@/components/sections/ask";
import { Build } from "@/components/sections/build";
import { Experience } from "@/components/sections/experience";
import { Footer } from "@/components/sections/footer";
import { Hero } from "@/components/sections/hero";
import { Proof } from "@/components/sections/proof";
import { Questions } from "@/components/sections/questions";
import { Ribbon } from "@/components/sections/ribbon";
import { Testimonials } from "@/components/sections/testimonials";
import { Work } from "@/components/sections/work";
import { contact, profile, projects, stack } from "@/content/portfolio";
import { testimonials } from "@/content/testimonials";
import { mailtoHref } from "@/lib/mailto";
import { showTestimonials } from "@/lib/testimonials";

// Desktop header pills follow the canvas; the menu lists every section in page order.
const NAV = [
  { href: "#work", label: "Work" },
  { href: "#about", label: "About" },
  { href: "#questions", label: "Questions" },
];

export default function Home() {
  // Filtered here, on the server, so entries still waiting for approval never reach a client prop (BR-008).
  const quotes = showTestimonials(testimonials);
  const mailto = profile.email ? mailtoHref(profile.email, contact.subject, contact.body) : null;
  const sections = [
    { href: "#work", label: "Work" },
    { href: "#about", label: "About" },
    { href: "#experience", label: "Experience" },
    { href: "#proof", label: "Proof" },
    { href: "#questions", label: "Questions" },
    { href: "#ask", label: "Ask Yuzu" },
    { href: "#contact", label: "Contact" },
  ];

  return (
    <>
      <a href="#main" className="sr-only z-[95] rounded-full bg-yellow px-5 py-3 font-semibold text-ink focus:not-sr-only focus:fixed focus:top-4 focus:left-4">
        Skip to content
      </a>
      <Intro />
      <main id="main" tabIndex={-1}>
        <Hero mailto={mailto} nav={NAV} sections={sections} elsewhere={profile.links} />
        <Ribbon items={stack} />
        <About />
        <Work projects={projects} quotes={quotes} />
        <Build />
        <Experience />
        <Proof />
        <Testimonials testimonials={quotes} projects={projects} />
        <Questions />
        <Ask />
      </main>
      <Footer mailto={mailto} />
    </>
  );
}
