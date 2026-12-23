"use client";

import { useRef, type ComponentPropsWithoutRef, type ElementType, type ReactNode } from "react";

import { introPlayed, whenIntroDone } from "@/lib/motion/intro-state";
import { gsap, MOTION_OK, SplitText, useGSAP } from "@/lib/motion/gsap";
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
        const q = gsap.utils.selector(el);
        const fromIntro = entrance === "intro";
        if (fromIntro && document.documentElement.classList.contains("intro-skip")) return;

        const build = (target: Element, index = 0) => {
          const trigger = fromIntro ? undefined : { trigger: target, start: "top 88%", once: true };
          const delay = fromIntro ? 0.1 + index * 0.08 : 0;
          if (target.hasAttribute("data-words")) {
            // mask keeps each word inside its own line box while it rises; aria labels the unsplit text once.
            const split = SplitText.create(target, { type: "words", mask: "words", aria: "auto" });
            return gsap.from(split.words, { yPercent: 115, ...SETTLE, delay, scrollTrigger: trigger });
          }
          if (target.hasAttribute("data-lift")) {
            // Transform only: the text is painted from the first frame, so Largest Contentful Paint does not wait
            // for the entrance (NFR-020). SplitText would swap in new, hidden word nodes and restart that clock.
            return gsap.from(target, { y: 56, ...SETTLE, delay, scrollTrigger: trigger });
          }
          if (target.hasAttribute("data-land")) {
            // Only the footer cat lands (Motion board: bounce.out is reserved for it).
            return gsap.from(target, { yPercent: -60, opacity: 0, ...LAND, delay: 0.2, scrollTrigger: trigger });
          }
          if (target.hasAttribute("data-pop") || target.hasAttribute("data-sticker")) {
            return gsap.from(target, { scale: 0.4, opacity: 0, ...POP, delay: delay + 0.3, scrollTrigger: trigger });
          }
          return gsap.from(target, { y: 48, opacity: 0, duration: SETTLE.duration, ease: SETTLE.ease, delay, scrollTrigger: trigger });
        };

        const targets = q("[data-words], [data-lift], [data-rise], [data-pop], [data-sticker], [data-land]");
        if (!fromIntro) {
          const tweens = targets.map((target) => build(target));
          const finish = () => {
            tweens.forEach((tween) => {
              if (tween.progress() === 1) return;
              tween.scrollTrigger?.kill();
              tween.progress(1);
            });
          };
          el.addEventListener("focusin", finish);
          return () => el.removeEventListener("focusin", finish);
        }
        // Under the curtain: start hidden now, play once the intro is done.
        const tl = gsap.timeline({ paused: true });
        targets.forEach((target, index) => tl.add(build(target, index), 0));
        const stop = whenIntroDone(() => (introPlayed() ? tl.play() : tl.progress(1)));
        return () => stop();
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
