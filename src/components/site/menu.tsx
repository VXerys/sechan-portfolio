"use client";

import { useEffect, useRef, type MouseEvent } from "react";

import { ArrowUpRight, Close } from "@/components/art/icons";
import { scrollToTarget, setScrollLocked } from "@/components/motion/smooth-scroll";
import { findShown } from "@/lib/dom";
import { gsap, MOTION_OK } from "@/lib/motion/gsap";

export type MenuLink = { href: string; label: string };

type Props = {
  open: boolean;
  onClose: () => void;
  sections: MenuLink[];
  elsewhere: MenuLink[];
  mailto: string | null;
  hours: string;
};

// Moves the reading position and keyboard focus to the section a link names, smoothly when Lenis runs.
export function goToSection(href: string) {
  const target = findShown(href);
  if (!target) return false;
  if (!scrollToTarget(target)) target.scrollIntoView();
  target.focus({ preventScroll: true });
  return true;
}

// A native modal dialog: the browser keeps focus inside it and closes it on Escape; this component adds the slide,
// the scroll lock, and returns focus to whichever button opened it (AC-149).
export function Menu({ open, onClose, sections, elsewhere, mailto, hours }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      opener.current = document.activeElement as HTMLElement | null;
      el.showModal();
      setScrollLocked(true);
      if (window.matchMedia(MOTION_OK).matches) {
        gsap.fromTo(el.querySelector("[data-panel]"), { xPercent: 104 }, { xPercent: 0, duration: 0.7, ease: "expo.out" });
        gsap.from(el.querySelectorAll("[data-item]"), { y: 36, opacity: 0, duration: 0.6, ease: "power3.out", stagger: 0.04, delay: 0.12 });
      }
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const onDialogClose = () => {
      setScrollLocked(false);
      opener.current?.focus();
      onClose();
    };
    el.addEventListener("close", onDialogClose);
    return () => el.removeEventListener("close", onDialogClose);
  }, [onClose]);

  const go = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    event.preventDefault();
    opener.current = null;
    dialog.current?.close();
    // Waits a frame so the scroll lock is released before the page moves.
    requestAnimationFrame(() => goToSection(href));
  };

  return (
    <dialog
      ref={dialog}
      aria-label="Menu"
      // The backdrop click lands on the dialog element itself, outside the panel.
      onClick={(event) => {
        if (event.target === dialog.current) dialog.current?.close();
      }}
      className="menu-dialog m-0 ml-auto h-dvh max-h-none w-full max-w-[520px] bg-transparent p-2 md:p-3"
    >
      <div data-panel className="flex h-full flex-col overflow-y-auto rounded-3xl bg-paper p-6 md:rounded-[40px] md:p-9" data-lenis-prevent>
        <div className="flex items-center justify-between">
          <span className="wordmark text-[1.75rem] leading-none text-orange-text">Sechan</span>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label="Close menu"
            className="arrow h-12 w-12 bg-sand text-ink transition-colors hover:bg-oat"
          >
            <Close />
          </button>
        </div>

        <nav aria-label="Sections" className="mt-10">
          <ul className="flex flex-col gap-1">
            {sections.map((link) => (
              <li key={link.href} data-item>
                <a
                  href={link.href}
                  onClick={(event) => go(event, link.href)}
                  className="display group flex items-center justify-between rounded-2xl py-1 text-[3.25rem] text-ink transition-colors hover:text-orange-text md:text-[4rem]"
                >
                  {link.label}
                  <span className="arrow arrow-turn h-11 w-11 bg-sand group-hover:bg-orange">
                    <ArrowUpRight />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-auto flex flex-col gap-5 pt-10" data-item>
          {mailto && (
            <a href={mailto} className="talk self-start">
              Start a project
              <span className="arrow arrow-turn">
                <ArrowUpRight />
              </span>
            </a>
          )}
          <div className="flex flex-wrap gap-2">
            {elsewhere.map((link) => (
              <a key={link.href} href={link.href} target="_blank" rel="noreferrer" className="pill bg-sand">
                {link.label}
                <ArrowUpRight size={16} />
              </a>
            ))}
          </div>
          <p className="text-[0.9375rem] text-muted">{hours}</p>
        </div>
      </div>
    </dialog>
  );
}
