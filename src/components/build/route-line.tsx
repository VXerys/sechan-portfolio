"use client";

import { useRef } from "react";

import { gsap, MOTION_OK, useGSAP } from "@/lib/motion/gsap";
import { SCRUB } from "@/lib/motion/timing";

const ROUTE =
  "M650 -40 C 650 80, 980 40, 1010 140 C 1040 240, 900 300, 860 230 C 820 160, 960 120, 1040 220 C 1140 340, 700 420, 420 430 C 200 440, 160 560, 300 600 C 420 640, 470 520, 380 500 C 280 480, 220 620, 520 700 C 900 800, 1150 760, 1080 900 C 1020 1020, 600 980, 420 1060 C 300 1110, 280 1170, 300 1220";

// The orange route that winds through the four services and draws itself while they scroll past (AC-097). The pale
// copy underneath shows the whole way from the start; without JavaScript or with reduced motion the orange line is
// simply complete. Stroke dashes repaint the line only and never move layout.
export function RouteLine() {
  const root = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const svg = root.current;
      if (!svg) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        // pathLength="100" makes the dash units percentages of the route, whatever the stretched size.
        gsap.fromTo(
          svg.querySelector("[data-draw]"),
          { strokeDasharray: "100 100", strokeDashoffset: 100 },
          { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: svg, start: "top 75%", end: "bottom 65%", scrub: SCRUB } },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <svg ref={root} viewBox="0 0 1300 1180" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-0 hidden h-full w-full md:block">
      <path d={ROUTE} fill="none" strokeWidth={18} strokeLinecap="round" vectorEffect="non-scaling-stroke" className="stroke-apricot" />
      <path data-draw d={ROUTE} pathLength={100} fill="none" strokeWidth={18} strokeLinecap="round" vectorEffect="non-scaling-stroke" className="stroke-orange" />
    </svg>
  );
}
