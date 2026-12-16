import type { StaticImageData } from "next/image";

import sechanWalk from "@/assets/art/sechan-walk.webp";
import yuzuWalk from "@/assets/art/yuzu-walk.webp";
import greyWalk from "@/assets/art/grey-walk.webp";
import sechanSeat from "@/assets/art/sechan-seat.webp";
import greyNap from "@/assets/art/grey-nap.webp";
import greySit from "@/assets/art/grey-sit.webp";
import proofIcons from "@/assets/art/proof-icons.webp";
import iconPhone from "@/assets/art/icon-phone.webp";
import iconBrowser from "@/assets/art/icon-browser.webp";
import iconDatabase from "@/assets/art/icon-database.webp";
import iconSpark from "@/assets/art/icon-spark.webp";
import yuzuFace from "@/assets/art/yuzu-face.webp";
import yuzuSeat from "@/assets/art/yuzu-seat.webp";

export type Art = { src: StaticImageData; frames: number; alt: string };

// The illustrated cast (F-012). Strips are stored in play order, so CSS can step them left to right. The cats are
// Sechan's own: Yuzu the orange tabby, and the grey-black one whose name is not recorded yet (A-020).
export const art = {
  sechanWalk: {
    src: sechanWalk,
    frames: 12,
    alt: "Illustrated Sechan walking in place, changing outfit every couple of strides: a black bomber with headphones and iced coffee, an orange overshirt, then a camel trench coat with sunglasses and a tote bag",
  },
  yuzuWalk: {
    src: yuzuWalk,
    frames: 12,
    alt: "Illustrated orange tabby cat walking, changing outfit every couple of strides: no clothes, a black puffer with an orange beanie, then a checked trench coat with sunglasses",
  },
  greyWalk: {
    src: greyWalk,
    frames: 12,
    alt: "Illustrated grey cat walking, changing outfit every couple of strides: no clothes, a black varsity jacket, then denim overalls with an orange bucket hat",
  },
  sechanSeat: {
    src: sechanSeat,
    frames: 1,
    alt: "Illustrated Sechan in a black bomber jacket typing on an orange laptop covered in stickers, his orange cat asleep and his grey cat peeking",
  },
  greyNap: {
    src: greyNap,
    frames: 3,
    alt: "Illustrated grey-black cat napping on a giant orange phone, now and then peeking with one eye and lifting her head to look around",
  },
  greySit: { src: greySit, frames: 1, alt: "Illustrated grey cat sitting on the letter E" },
  yuzuFace: { src: yuzuFace, frames: 2, alt: "" },
  yuzuSeat: { src: yuzuSeat, frames: 1, alt: "Illustrated orange cat Yuzu sitting and waving" },
} satisfies Record<string, Art>;

// One sheet, five drawings in the order Proof shows its cards.
export const proofIconSheet = { src: proofIcons, frames: 5 };

export const serviceIcons: Record<"mobile" | "web" | "backend" | "ai", StaticImageData> = {
  mobile: iconPhone,
  web: iconBrowser,
  backend: iconDatabase,
  ai: iconSpark,
};
