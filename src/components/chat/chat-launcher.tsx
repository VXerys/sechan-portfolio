"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type RefObject } from "react";

import { Sprite } from "@/components/art/sprite";
import type { ChatCopy } from "@/content/chat-copy";
import { art } from "@/content/art";
import { cx } from "@/lib/cx";

// The bottom strip of the viewport where the launcher floats. A percentage, so a resize needs no new observer.
const STRIP = "-86% 0px 0px 0px";

// What is under the launcher: the orange footer switches it to its ink colours, and anything marked
// data-launcher-yields (the Ask card, the footer's links) makes it step aside, so it never covers a control.
function useLauncherStrip() {
  const pathname = usePathname();
  const [strip, setStrip] = useState({ footer: false, yields: false });

  useEffect(() => {
    // All matches: the page left behind stays in the document, hidden, and a hidden element never intersects.
    const footers = [...document.querySelectorAll("#contact")];
    const yielding = [...document.querySelectorAll("[data-launcher-yields]")];
    const inside = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) inside.add(entry.target);
          else inside.delete(entry.target);
        }
        setStrip({ footer: footers.some((el) => inside.has(el)), yields: yielding.some((el) => inside.has(el)) });
      },
      { rootMargin: STRIP },
    );
    [...footers, ...yielding].forEach((el) => observer.observe(el));
    return () => observer.disconnect();
    // A client navigation swaps the footer and the sections, so they are looked up again per page.
  }, [pathname]);

  return strip;
}

type Props = { ref: RefObject<HTMLButtonElement | null>; copy: ChatCopy; open: boolean; controls?: string; onOpen: () => void };

// Bottom right on every page (AC-100). The dock around it ends above the footer wordmark, so at the end of the page
// the launcher comes to rest beside the copyright line. Out of the way it stays in the tab order and comes back on
// keyboard focus.
export function ChatLauncher({ ref, copy, open, controls, onOpen }: Props) {
  const { footer, yields } = useLauncherStrip();

  return (
    <div className="chat-dock">
      <button
        ref={ref}
        type="button"
        onClick={onOpen}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={controls}
        aria-label={copy.launcherAria}
        data-over={footer ? "footer" : undefined}
        data-aside={yields || undefined}
        className={cx("chat-launcher", open && "hidden")}
      >
        <span className="w-10 overflow-hidden rounded-full bg-paper">
          <Sprite src={art.yuzuFace.src} frames={art.yuzuFace.frames} mode="blink" alt="" />
        </span>
        {copy.launcher}
      </button>
    </div>
  );
}
