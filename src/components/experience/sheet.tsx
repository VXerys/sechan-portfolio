"use client";

import { useRef, type ReactNode } from "react";

import { gsap, MOTION_OK, useGSAP } from "@/lib/motion/gsap";
import { SCRUB } from "@/lib/motion/timing";

// The rounded chapter sheet inside a server section. It rises a little while its section scrolls in, so it reads as
// sliding over the chapter before it, and it carries any [data-edge-walk] figure along its top edge with the same
// scroll. The trigger is the section around the sheet, so the moving sheet never shifts its own start and end.
// Without JavaScript or under reduced motion nothing is set, so the sheet rests in place (AC-145).
export function Sheet({ rise = 64, className, children }: { rise?: number; className?: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      const trigger = el?.parentElement;
      if (!el || !trigger) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(el, { y: rise }, { y: 0, ease: "none", scrollTrigger: { trigger, start: "top bottom", end: "top 35%", scrub: SCRUB } });

        el.querySelectorAll<HTMLElement>("[data-edge-walk]").forEach((walker) => {
          // Stops before the rounded corner, where the edge starts to fall away, so the paws never leave it (BR-021).
          const travel = () => {
            const corner = parseFloat(getComputedStyle(el).borderTopRightRadius) || 0;
            const room = el.clientWidth - corner - walker.offsetLeft - walker.offsetWidth;
            return Math.max(0, Math.min(el.clientWidth * 0.3, room));
          };
          gsap.fromTo(
            walker,
            { x: 0 },
            { x: travel, ease: "none", scrollTrigger: { trigger, start: "top bottom", end: "top top", scrub: SCRUB, invalidateOnRefresh: true } },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
