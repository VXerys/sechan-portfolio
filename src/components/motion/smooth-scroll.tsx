"use client";

import { useEffect } from "react";
import Lenis from "lenis";

import { findShown } from "@/lib/dom";
import { whenIntroDone } from "@/lib/motion/intro-state";
import { gsap, MOTION_OK, ScrollTrigger } from "@/lib/motion/gsap";

let instance: Lenis | null = null;
let lockedBeforeStart = false;

// The intro can ask for a lock before Lenis exists, so the request is remembered and applied on start.
export function setScrollLocked(locked: boolean) {
  lockedBeforeStart = locked;
  document.documentElement.style.overflow = locked ? "hidden" : "";
  if (!instance) return;
  if (locked) instance.stop();
  else instance.start();
}

export function scrollToTarget(target: string | HTMLElement | number) {
  if (instance) {
    instance.scrollTo(target, { duration: 1.4 });
    return true;
  }
  return false;
}

// Moves the reading position and keyboard focus to the section a link names, smoothly when Lenis runs.
export function goToSection(href: string) {
  const target = findShown(href);
  if (!target) return false;
  if (!scrollToTarget(target)) target.scrollIntoView();
  target.focus({ preventScroll: true });
  return true;
}

// Same-page hash links are handled here for the whole site. Left to the browser they add a history entry that Next
// does not own, and the first Back press after one of them then changes the address but not the page.
function onHashLink(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = (event.target as Element | null)?.closest?.("a[href*='#']");
  if (!(link instanceof HTMLAnchorElement) || link.target === "_blank" || !link.hash) return;
  if (link.origin !== location.origin || link.pathname !== location.pathname || link.search !== location.search) return;
  if (goToSection(link.hash)) event.preventDefault();
}

export function SmoothScroll() {
  useEffect(() => {
    document.addEventListener("click", onHashLink);
    // An opened or closed answer changes the page height, so everything below it is measured again. toggle does not
    // bubble; capture hears it from here.
    const remeasure = () => ScrollTrigger.refresh();
    document.addEventListener("toggle", remeasure, true);
    return () => {
      document.removeEventListener("click", onHashLink);
      document.removeEventListener("toggle", remeasure, true);
    };
  }, []);

  useEffect(() => {
    // Under reduced motion the browser's native scroll is the final state; Lenis never starts.
    if (!window.matchMedia(MOTION_OK).matches) return;

    // Without stopInertiaOnNavigate a click during a wheel glide opens the next page part-way down: Next resets the
    // scroll to the top and Lenis, still gliding, writes the old position back a frame later.
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true, stopInertiaOnNavigate: true });
    instance = lenis;
    if (lockedBeforeStart) lenis.stop();
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    // Lenis wants lag smoothing off so scroll and triggers stay in sync, but only after the intro: during it,
    // smoothing keeps the curtain from skipping frames. The intro also refreshes triggers once fonts have settled.
    const stopWaiting = whenIntroDone(() => gsap.ticker.lagSmoothing(0));

    return () => {
      stopWaiting();
      gsap.ticker.remove(tick);
      lenis.destroy();
      instance = null;
    };
  }, []);

  return null;
}
