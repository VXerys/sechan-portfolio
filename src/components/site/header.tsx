"use client";

import { useCallback, useEffect, useState, type MouseEvent } from "react";

import { ArrowUpRight } from "@/components/art/icons";
import { goToSection, Menu, type MenuLink } from "@/components/site/menu";
import { cx } from "@/lib/cx";

type Props = {
  nav: MenuLink[];
  sections: MenuLink[];
  elsewhere: MenuLink[];
  mailto: string | null;
  hours: { days: string; time: string; zone: string };
};

function onAnchor(event: MouseEvent<HTMLAnchorElement>) {
  const href = event.currentTarget.getAttribute("href");
  if (href?.startsWith("#") && goToSection(href)) event.preventDefault();
}

// The hero's own header (canvas: section pills, wordmark, hours, Let's talk) plus a floating Menu pill that appears
// once the hero has scrolled away, so the sections stay one tap away from anywhere on the page (AC-088, AC-005).
export function Header({ nav, sections, elsewhere, mailto, hours }: Props) {
  const [open, setOpen] = useState(false);
  const [floating, setFloating] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const hero = document.getElementById("top");
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => setFloating(!entry.isIntersecting), { rootMargin: "-120px 0px 0px 0px" });
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  const hoursLine = `${hours.days}, ${hours.time} ${hours.zone}`;

  return (
    <>
      <header className="relative z-20 grid grid-cols-[1fr_auto] items-center gap-4 lg:grid-cols-[1fr_auto_1fr]">
        <nav aria-label="Sections" className="hidden gap-2 lg:flex">
          {nav.map((link) => (
            <a key={link.href} href={link.href} onClick={onAnchor} className="pill">
              {link.label}
            </a>
          ))}
        </nav>
        <a href="#top" onClick={onAnchor} aria-label="Sechan Alfarisi, home" className="wordmark inline-flex min-h-11 items-center text-[1.75rem] leading-none text-orange-text md:text-[2.375rem]">
          Sechan
        </a>
        <div className="flex items-center justify-end gap-2 md:gap-4">
          <p className="hidden text-[1.0625rem] leading-tight font-medium lg:block">
            {hours.days}{" "}
            <br />
            {hours.time} <span className="text-[0.8125rem] text-muted">{hours.zone}</span>
          </p>
          <button type="button" onClick={() => setOpen(true)} className="pill min-h-11 px-4 lg:hidden" aria-haspopup="dialog">
            Menu
          </button>
          <a href="#contact" onClick={onAnchor} className="talk hidden md:inline-flex">
            Let&apos;s talk
            <span className="arrow arrow-turn">
              <ArrowUpRight />
            </span>
          </a>
          <a href="#contact" onClick={onAnchor} aria-label="Let's talk" className="arrow h-11 w-11 bg-ink text-paper md:hidden">
            <ArrowUpRight />
          </a>
        </div>
      </header>

      {/* Hidden from the tab order while the hero header is on screen, so keyboard users never meet two menus. */}
      <div
        className={cx(
          "fixed top-3 right-3 z-40 flex items-center gap-1.5 rounded-full bg-paper p-1.5 shadow-[var(--shadow-sticker)] transition-[translate,opacity] duration-500 ease-[var(--ease-settle)] md:top-5 md:right-5",
          floating ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-24 opacity-0",
        )}
        inert={!floating}
      >
        <button type="button" onClick={() => setOpen(true)} className="pill min-h-11 bg-sand px-5" aria-haspopup="dialog">
          Menu
        </button>
        <a href="#contact" onClick={onAnchor} aria-label="Let's talk" className="arrow h-11 w-11 bg-ink text-paper">
          <ArrowUpRight />
        </a>
      </div>

      <Menu open={open} onClose={close} sections={sections} elsewhere={elsewhere} mailto={mailto} hours={hoursLine} />
    </>
  );
}
