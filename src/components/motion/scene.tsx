"use client";

import { useRef, type ComponentPropsWithoutRef, type ElementType, type ReactNode } from "react";

import { introPlayed, whenIntroDone } from "@/lib/motion/intro-state";
import { gsap, MOTION_OK, ScrollTrigger, SplitText, useGSAP } from "@/lib/motion/gsap";
import { LAND, POP, SETTLE } from "@/lib/motion/timing";

type SceneProps<T extends ElementType> = {
  as?: T;
  // The hero is under the intro curtain: its entrance waits for the curtain, and is skipped when there was none.
  entrance?: "scroll" | "intro";
  children: ReactNode;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "children">;

// Gives a server-rendered section its entrances by data attribute, so the section itself stays a Server Component:
// [data-words] headings rise word by word, [data-rise] blocks settle up, [data-pop] stickers pop in, [data-land] drops,
// and [data-lift] slides up without ever being hidden (the hero headline, which must count as painted at once).
// Everything is visible in the HTML; the hidden start state is set here, so content shows without JavaScript and
// under reduced motion nothing moves (AC-007, AC-145). Start states use opacity, never visibility, so links and
// buttons that have not scrolled in yet stay in the tab order; focusing one finishes the section's entrance.
export function Scene<T extends ElementType = "section">({ as, entrance = "scroll", children, ...rest }: SceneProps<T>) {
  const Tag = (as ?? "section") as ElementType;
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const fromIntro = entrance === "intro";
        if (fromIntro && document.documentElement.classList.contains("intro-skip")) return;

        const build = (target: Element, index = 0) => {
          const delay = fromIntro ? 0.1 + index * 0.08 : 0;
          if (target.hasAttribute("data-words")) {
            // mask keeps each word inside its own line box while it rises; aria labels the unsplit text once.
            const split = SplitText.create(target, { type: "words", mask: "words", aria: "auto" });
            return gsap.from(split.words, { yPercent: 115, ...SETTLE, delay, paused: true });
          }
          if (target.hasAttribute("data-lift")) {
            // Transform only: the text is painted from the first frame, so Largest Contentful Paint does not wait
            // for the entrance (NFR-020). SplitText would swap in new, hidden word nodes and restart that clock.
            return gsap.from(target, { y: 56, ...SETTLE, delay, paused: true });
          }
          if (target.hasAttribute("data-land")) {
            // Only the footer cat lands (Motion board: bounce.out is reserved for it).
            return gsap.from(target, { yPercent: -60, opacity: 0, ...LAND, delay: 0.2, paused: true });
          }
          if (target.hasAttribute("data-pop") || target.hasAttribute("data-sticker")) {
            return gsap.from(target, { scale: 0.4, opacity: 0, ...POP, delay: delay + 0.3, paused: true });
          }
          return gsap.from(target, { y: 48, opacity: 0, duration: SETTLE.duration, ease: SETTLE.ease, delay, paused: true });
        };

        const targets = gsap.utils.toArray<Element>("[data-words], [data-lift], [data-rise], [data-pop], [data-sticker], [data-land]", el);
        // Start states apply at once, before paint.
        const tweens = targets.map((target, index) => build(target, index));

        if (fromIntro) return whenIntroDone(() => tweens.forEach((tween) => (introPlayed() ? tween.play() : tween.progress(1))));

        // Triggers wait one frame: Next resets the scroll after child effects have run, and a trigger measured against
        // the previous page's scroll position would play everything off-screen.
        let triggers: ScrollTrigger[] = [];
        const frame = requestAnimationFrame(() => {
          triggers = targets.map((target, index) => ScrollTrigger.create({ trigger: target, start: "top 88%", once: true, onEnter: () => tweens[index].play() }));
        });
        const finish = (event: FocusEvent) => {
          // A menu jump focuses the section itself; only focus on something inside it needs the content right away.
          if (event.target === el) return;
          triggers.forEach((trigger) => trigger.kill());
          tweens.forEach((tween) => tween.progress(1));
        };
        el.addEventListener("focusin", finish);
        return () => {
          cancelAnimationFrame(frame);
          triggers.forEach((trigger) => trigger.kill());
          el.removeEventListener("focusin", finish);
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <Tag ref={root} {...rest}>
      {children}
    </Tag>
  );
}
