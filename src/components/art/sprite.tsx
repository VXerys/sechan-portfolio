import Image, { type StaticImageData } from "next/image";
import type { CSSProperties } from "react";

import { cx } from "@/lib/cx";

type Mode = "walk" | "nap" | "blink" | "still";

type SpriteProps = {
  src: StaticImageData;
  frames: number;
  alt: string;
  mode?: Mode;
  // Cats walk half a drawing out of step with Sechan (owner decision Q11).
  late?: boolean;
  boil?: boolean;
  // For still sheets: which drawing of the strip to show (proof icons).
  frame?: number;
  // Hero sprites load at once but behind the text and fonts; everything else waits until it nears the viewport.
  eager?: boolean;
  className?: string;
  style?: CSSProperties;
};

// One frame of a horizontal strip in a box of the frame's own ratio, so the box holds its size before the image
// arrives (EC-031). CSS steps the strip; under reduced motion it rests on the first drawing.
export function Sprite({ src, frames, alt, mode = "walk", late, boil, frame = 0, eager, className, style }: SpriteProps) {
  const frameStyle = { "--frames": frames, aspectRatio: `${src.width / frames} / ${src.height}`, ...style } as CSSProperties;
  return (
    <div className={cx("sprite", mode !== "still" && `sprite-${mode}`, late && "sprite-late", boil && "boil", className)} style={frameStyle}>
      {/* Strips are shown at their own pixels: resizing would blur the frame edges, so the optimizer is skipped. */}
      <Image
        src={src}
        alt={alt}
        unoptimized
        draggable={false}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "low" : undefined}
        style={frame ? { transform: `translateX(${(-frame / frames) * 100}%)` } : undefined}
      />
    </div>
  );
}
