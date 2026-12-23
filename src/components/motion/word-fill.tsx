"use client";

import { useRef } from "react";

import { gsap, MOTION_OK, useGSAP } from "@/lib/motion/gsap";
import { SCRUB } from "@/lib/motion/timing";
import { cx } from "@/lib/cx";

type Word = { text: string; accent: boolean };

// The About paragraph fills word by word while it scrolls through (AC-094). Two identical layers share one grid cell:
// the peach one underneath is decoration, the top one is the real text. Only the top words' opacity moves, so the
// paragraph is complete and readable before JavaScript, and under reduced motion it never starts empty.
export function WordFill({ words, className }: { words: Word[]; className?: string }) {
  const root = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          el.querySelectorAll("[data-fill] > span"),
          { opacity: 0 },
          { opacity: 1, ease: "none", stagger: 0.1, scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 42%", scrub: SCRUB } },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const layer = (fill: boolean) =>
    words.map((word, index) => (
      <span key={index} className={fill ? (word.accent ? "text-orange-text" : "text-ink") : "text-peach"}>
        {word.text}{" "}
      </span>
    ));

  return (
    <p ref={root} className={cx("grid", className)}>
      <span aria-hidden="true" className="[grid-area:1/1]">
        {layer(false)}
      </span>
      <span data-fill className="[grid-area:1/1]">
        {layer(true)}
      </span>
    </p>
  );
}
