import Image from "next/image";
import Link from "next/link";

import { ArrowUpRight } from "@/components/art/icons";
import { Scene } from "@/components/motion/scene";
import { CopyEmail } from "@/components/site/copy-email";
import { art } from "@/content/art";
import { hours, profile, sectionCopy } from "@/content/portfolio";

const MENU = [
  { href: "#work", label: "Work" },
  { href: "#about", label: "About" },
  { href: "#experience", label: "Experience" },
  { href: "#questions", label: "Questions" },
  { href: "#ask", label: "Ask Yuzu" },
];

// Footer (FR-057), after the two26 footer: orange sheet, the contact path (prefilled draft, copy, profiles), the
// working hours, and a SECHAN wordmark whose E holds the grey cat (AC-143, AC-144). On other pages the menu links
// point back at the home page sections.
export function Footer({ mailto, home = true }: { mailto: string | null; home?: boolean }) {
  const prefix = home ? "" : "/";

  return (
    <Scene
      as="footer"
      id="contact"
      tabIndex={-1}
      aria-labelledby="contact-title"
      className="relative overflow-hidden rounded-t-[44px] bg-orange-deep px-4 pt-12 text-ink md:rounded-t-sheet md:px-7 md:pt-20"
    >
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full stroke-flame">
        <path
          d="M-60 200 C 160 40, 380 120, 330 260 C 290 380, 130 340, 170 240 C 220 120, 520 110, 640 240 C 760 370, 600 470, 540 400 C 470 320, 700 230, 860 300 C 1040 380, 980 540, 880 520 C 780 500, 860 340, 1060 330 C 1260 320, 1300 520, 1500 460 M-80 620 C 120 520, 300 640, 260 740 C 220 840, 80 780, 140 700 C 210 610, 460 640, 520 780"
          fill="none"
          strokeWidth={56}
          strokeLinecap="round"
        />
      </svg>

      <div data-launcher-yields className="relative mx-auto flex max-w-[1384px] flex-wrap justify-between gap-12">
        <div className="flex flex-[1_1_520px] flex-col items-start gap-6 md:gap-7">
          <h2 id="contact-title" data-words className="display max-w-[640px] text-[3.25rem] leading-[0.88] text-paper normal-case md:text-[clamp(3.5rem,6.6vw,6.5rem)]">
            Scrolled this far?{" "}
            <br />
            Let&apos;s talk.
          </h2>
          <div data-rise className="flex flex-wrap gap-3">
            {mailto && (
              <a href={mailto} className="talk">
                Start a project
                <span className="arrow arrow-turn bg-paper">
                  <ArrowUpRight />
                </span>
              </a>
            )}
            {profile.email && <CopyEmail email={profile.email} className="min-h-[3.25rem]" />}
          </div>
          {profile.email && (
            <div data-rise className="mt-2 flex flex-col gap-1.5 md:mt-4">
              <span className="text-base font-semibold">Email me</span>
              <a href={`mailto:${profile.email}`} className="text-[1.25rem] font-semibold [overflow-wrap:anywhere] text-paper hover:underline min-[400px]:text-[1.5rem] md:text-[1.625rem]">
                {profile.email}
              </a>
            </div>
          )}
        </div>

        <div data-rise className="grid w-full flex-[0_1_620px] grid-cols-2 gap-8 md:w-auto md:grid-cols-3">
          <nav aria-label="Footer" className="flex flex-col gap-3.5">
            <span className="text-base font-semibold">Menu</span>
            {MENU.map((link) => (
              <Link key={link.href} href={`${prefix}${link.href}`} className="text-lg font-medium hover:underline md:text-[1.375rem]">
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex flex-col gap-3.5">
            <span className="text-base font-semibold">Elsewhere</span>
            {profile.links.map((link) => (
              <a key={link.href} href={link.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-lg font-medium hover:underline md:text-[1.375rem]">
                {link.label}
                <ArrowUpRight size={16} />
              </a>
            ))}
          </div>
          <div className="col-span-2 flex flex-col gap-3.5 md:col-span-1">
            <span className="text-base font-semibold">Based in</span>
            <span className="text-lg leading-tight font-medium md:text-[1.375rem]">
              {hours.place}{" "}
              <br />
              {hours.zone}
            </span>
            <span className="text-base leading-snug font-medium">
              {hours.days}{" "}
              <br />
              {hours.time}
            </span>
            <span className="mt-2 text-base leading-snug">{sectionCopy.footer}</span>
          </div>
        </div>
      </div>

      {/* The right end is the chat launcher's resting place: under this row on phones, inside it from 768 px. */}
      <div className="relative mx-auto mt-14 flex max-w-[1384px] justify-between gap-4 pb-[4.25rem] text-sm font-medium md:mt-14 md:min-h-[3.25rem] md:items-center md:justify-start md:gap-8 md:pb-0">
        <span>
          © {sectionCopy.copyrightYear} {profile.name}
        </span>
        <a href="#top" className="hover:underline">
          Back to top ↑
        </a>
      </div>

      {/* The cat's offsets are in em of the wordmark, so she stays on the E's top bar at every width (AC-144). */}
      <div className="relative -mx-4 mt-6 h-(--wordmark-band) md:-mx-7">
        <span aria-hidden="true" className="wordmark absolute inset-x-0 -bottom-[4vw] text-center lg:-bottom-[40px] text-[23vw] leading-none tracking-[-0.02em] whitespace-nowrap text-cream">
          S
          <span className="relative inline-block">
            E
            <span data-land className="absolute top-[-0.508em] left-[0.19em] w-[0.34em]">
              <span className="sway block">
                <Image src={art.greySit.src} alt="" unoptimized loading="lazy" className="boil block h-auto w-full" />
              </span>
            </span>
          </span>
          CHAN
        </span>
      </div>
    </Scene>
  );
}
