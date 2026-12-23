import type { CSSProperties, ReactNode } from "react";

import { cx } from "@/lib/cx";

const TONES = {
  ink: "bg-ink text-paper",
  espresso: "bg-espresso text-paper",
  yellow: "bg-yellow text-ink",
  orange: "bg-orange text-ink",
  paper: "bg-paper text-ink",
} as const;

export type StickerTone = keyof typeof TONES;

// A tilted label that repeats a fact already stated nearby; position comes from the caller's classes.
export function Sticker({
  tone,
  tilt,
  className,
  style,
  children,
}: {
  tone: StickerTone;
  tilt: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <span data-sticker className={cx("sticker", TONES[tone], className)} style={{ rotate: `${tilt}deg`, ...style }}>
      {children}
    </span>
  );
}
