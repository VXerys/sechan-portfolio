import type { ReactNode } from "react";

import { cx } from "@/lib/cx";

// Hand-written aside in Caveat. Notes only repeat or joke about what a label already says, so they are decorative
// for assistive technology unless the caller marks them otherwise.
export function Note({ tilt = 0, className, decorative = true, children }: { tilt?: number; className?: string; decorative?: boolean; children: ReactNode }) {
  return (
    <span className={cx("note", className)} style={{ rotate: `${tilt}deg` }} aria-hidden={decorative || undefined}>
      {children}
    </span>
  );
}

const SCRIBBLES = {
  right: { box: "0 0 90 60", d: "M6 10 C 30 30, 54 36, 82 38 M 66 26 L 83 38 L 64 48" },
  down: { box: "0 0 70 60", d: "M10 6 C 22 24, 34 36, 52 50 M 38 48 L 53 51 L 52 36" },
  downLeft: { box: "0 0 70 64", d: "M14 6 C 20 26, 30 40, 50 54 M 36 54 L 51 55 L 49 41" },
} as const;

// The pen arrow that points from a note to what it talks about.
export function Scribble({ shape, className }: { shape: keyof typeof SCRIBBLES; className?: string }) {
  const s = SCRIBBLES[shape];
  return (
    <svg viewBox={s.box} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d={s.d} />
    </svg>
  );
}
