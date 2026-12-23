"use client";

import { useRef } from "react";

import { Sprite } from "@/components/art/sprite";
import { setScrollLocked } from "@/components/motion/smooth-scroll";
import { art } from "@/content/art";
import { finishIntro, introPlayed, markIntroPlayed } from "@/lib/motion/intro-state";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { INTRO_SEEN_KEY, POP } from "@/lib/motion/timing";

// If anything stalls (a slow image decode, a throttled tab), the curtain still lifts.
const SAFETY_MS = 4500;

// Set while an unfinished intro is torn down, so a remount can take over before anything waiting for it is released.
let release: number | undefined;

// First load in a tab only (AC-092): Sechan and both cats walk across cream, the wordmark pops in, an orange rounded
// wave rises and lifts the curtain away, all within 3 s. The boot script hides the curtain before paint on a reload
// in the same tab and under reduced motion, and this component then only releases whatever waits for it.
export function Intro() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const el = root.current;
    const html = document.documentElement;
    window.clearTimeout(release);
    html.dataset.intro = "started";
    // introPlayed() covers a client-side return to the home page, where the boot script does not run again.
    if (!el || introPlayed() || html.classList.contains("intro-skip") || !window.matchMedia(MOTION_OK).matches) {
      finishIntro();
      return;
    }

    window.scrollTo(0, 0);
    setScrollLocked(true);

    // The hero plays its entrance only when the curtain really lifted, so it is marked here and not at the start.
    const reveal = () => {
      markIntroPlayed();
      finishIntro();
    };
    let ended = false;
    const end = () => {
      if (ended) return;
      ended = true;
      try {
        sessionStorage.setItem(INTRO_SEEN_KEY, "1");
      } catch {
        // Private modes can refuse storage; the intro then plays again on reload, which is harmless.
      }
      gsap.set(el, { display: "none" });
      // From here on the page behaves like a reload in this tab: the hero mounts settled on any later visit.
      html.classList.add("intro-skip");
      setScrollLocked(false);
      reveal();
      // The boot script took over scroll restoration for the intro only; from here Back returns to where the visitor
      // was. GSAP keeps its own copy of the setting and re-applies it on refresh, so it has to be told as well.
      ScrollTrigger.clearScrollMemory("auto");
      // Fonts and images settle while the curtain is up, so trigger positions are measured again once it is gone.
      ScrollTrigger.refresh();
    };
    const safety = window.setTimeout(end, SAFETY_MS);

    const q = gsap.utils.selector(el);
    const tl = gsap.timeline({ onComplete: end });
    tl.fromTo(q("[data-walkers]"), { xPercent: -70 }, { xPercent: 70, duration: 2.1, ease: "none" }, 0)
      .fromTo(q("[data-word]"), { scale: 0.3, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, ...POP }, 0.45)
      .fromTo(q("[data-wave]"), { yPercent: 100 }, { yPercent: 0, duration: 0.5, ease: "power3.in" }, 1.6)
      .to(el, { yPercent: -100, duration: 0.6, ease: "power3.inOut" }, 2.1)
      // The hero starts rising as the curtain lifts, not after it: the reveal overlaps, and the headline paints
      // 0.6 s sooner, which is what Largest Contentful Paint measures (NFR-020). Scroll stays locked until the end.
      .call(reveal, undefined, 2.1);

    // Any key or tap jumps to the end, so nobody waits for a greeting they have already seen.
    const skip = () => tl.progress(1);
    window.addEventListener("keydown", skip, { once: true });
    el.addEventListener("pointerdown", skip, { once: true });

    return () => {
      window.clearTimeout(safety);
      window.removeEventListener("keydown", skip);
      el.removeEventListener("pointerdown", skip);
      if (ended) return;
      // Strict Mode mounts twice in development, and the second mount must play the intro from the start. When nothing
      // remounts (the visitor left mid-intro), whatever waits for the intro is released a moment later.
      setScrollLocked(false);
      release = window.setTimeout(finishIntro, 100);
    };
  });

  return (
    <div ref={root} aria-hidden="true" className="intro-overlay fixed inset-0 z-[90] flex-col items-center justify-center overflow-hidden bg-cream">
      {/* Start states are inline, so the first paint before hydration already matches the timeline's first frame. */}
      <span data-word style={{ opacity: 0 }} className="wordmark relative z-10 text-[24vw] leading-none text-orange-text md:text-[16vw]">
        Sechan
      </span>
      <div data-walkers style={{ transform: "translateX(-70%)" }} className="absolute bottom-[8vh] left-0 flex w-full items-end justify-center gap-[2vw]">
        <Sprite src={art.greyWalk.src} frames={12} alt="" late eager className="w-[22vw] max-w-[220px]" />
        <Sprite src={art.sechanWalk.src} frames={12} alt="" eager className="w-[30vw] max-w-[300px]" />
        <Sprite src={art.yuzuWalk.src} frames={12} alt="" late eager className="w-[22vw] max-w-[220px]" />
      </div>
      <div data-wave style={{ transform: "translateY(100%)" }} className="absolute inset-x-[-10%] top-0 bottom-[-20vh] z-20 rounded-t-[50%_18vh] bg-orange-deep" />
    </div>
  );
}
