"use client";

import { useRef } from "react";

import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";

// Idle drift in viewBox units per second; scrolling adds speed in the scroll's direction, then it eases back (AC-093).
const IDLE = 60;
const BOOST = 0.18;

// The orange band that carries the stack names along a curve out of the hero (FR-050). startOffset is an SVG text
// attribute: it repaints the band's text only and never changes page layout, so it is safe to drive every frame.
export function Ribbon({ items }: { items: string[] }) {
  const root = useRef<HTMLElement>(null);
  const line = `${items.map((item) => item.toUpperCase()).join(" • ")} • `;

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const paths = Array.from(el.querySelectorAll<SVGTextPathElement>("textPath"));
        const texts = Array.from(el.querySelectorAll<SVGTextElement>("text"));
        let offset = 0;
        let boost = 0;
        const trigger = ScrollTrigger.create({
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            boost = gsap.utils.clamp(-1600, 1600, self.getVelocity() * BOOST);
          },
        });
        const tick = (_time: number, deltaMs: number) => {
          if (!trigger.isActive) return;
          const dt = deltaMs / 1000;
          boost += (0 - boost) * Math.min(1, dt * 2.5);
          offset -= (IDLE + Math.abs(boost)) * dt * (boost < 0 ? -1 : 1);
          paths.forEach((path, i) => {
            // The text holds the list twice; wrapping at one copy's length makes the loop seamless.
            const half = texts[i].getComputedTextLength() / 2;
            // The band for the other breakpoint is display: none and measures 0; it is left alone.
            if (half < 1) return;
            const wrapped = gsap.utils.wrap(-half, 0, offset);
            path.setAttribute("startOffset", String(wrapped));
          });
        };
        gsap.ticker.add(tick);
        return () => {
          gsap.ticker.remove(tick);
          trigger.kill();
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-label={`Stack: ${items.join(", ")}`} className="relative -mt-0.5 bg-cream">
      <svg viewBox="0 0 1440 390" role="presentation" aria-hidden="true" className="hidden w-full md:block">
        <path d="M-140 0 H 1580 V 144 C 960 94, 340 180, -140 370 Z" className="fill-blush" />
        <path id="band-wide" d="M-140 370 C 340 180, 960 94, 1580 144" fill="none" strokeWidth={132} className="stroke-orange-deep" />
        <text fontSize={66} dy={24} className="display fill-paper">
          <textPath href="#band-wide" startOffset="0">
            {line}
            {line}
          </textPath>
        </text>
      </svg>
      <svg viewBox="0 0 390 170" role="presentation" aria-hidden="true" className="block w-full md:hidden">
        <path d="M-40 0 H 430 V 50 C 260 34, 80 70, -40 140 Z" className="fill-blush" />
        <path id="band-narrow" d="M-40 140 C 80 70, 260 34, 430 50" fill="none" strokeWidth={58} className="stroke-orange-deep" />
        <text fontSize={30} dy={11} className="display fill-paper">
          <textPath href="#band-narrow" startOffset="0">
            {line}
            {line}
          </textPath>
        </text>
      </svg>
    </section>
  );
}
