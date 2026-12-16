import { Sprite } from "@/components/art/sprite";
import { proofIconSheet } from "@/content/art";
import type { Achievement } from "@/content/portfolio";
import { cx } from "@/lib/cx";

type Look = { card: string; headline: string; chip: string; issuer: string; tilt: string };

// Canvas colours per kind. Every text colour is a tested pair for its surface (contrast.test.ts); orange-text only
// carries the 40 px and larger headline on paper (BR-020).
const LOOKS: Record<Achievement["kind"], Look> = {
  Award: { card: "bg-yellow text-ink", headline: "text-ink", chip: "bg-ink text-paper", issuer: "text-ink-soft", tilt: "-rotate-1" },
  Funding: { card: "bg-espresso text-paper", headline: "text-yellow", chip: "bg-yellow text-ink", issuer: "text-warm", tilt: "rotate-[1.5deg]" },
  Paper: { card: "bg-orange text-ink", headline: "text-ink", chip: "bg-ink text-paper", issuer: "text-ink", tilt: "-rotate-[1.5deg]" },
  Program: { card: "bg-ink text-paper", headline: "text-orange", chip: "bg-orange text-ink", issuer: "text-warm", tilt: "rotate-1" },
  Certification: { card: "bg-paper text-ink", headline: "text-orange-text", chip: "bg-orange text-ink", issuer: "text-muted", tilt: "-rotate-2" },
  Course: { card: "bg-paper text-ink", headline: "text-ink", chip: "bg-ink text-paper", issuer: "text-muted", tilt: "rotate-1" },
};

// One proof card: drawn icon, kind and year chips, headline, sub line and issuer (AC-140). The feature card lies in a
// row with a large icon; the others hang a smaller icon over their top-right corner.
export function ProofCard({ item, icon, feature }: { item: Achievement; icon: number; feature: boolean }) {
  const look = LOOKS[item.kind];
  return (
    <li
      data-rise
      className={cx(
        "relative flex flex-col gap-x-9 gap-y-6 rounded-xl px-6 pt-6 pb-7 shadow-card md:gap-y-7 md:rounded-[2.5rem]",
        feature ? "md:col-span-2 md:flex-row md:items-center md:py-7 md:pr-10 md:pl-7" : "md:px-[30px] md:pt-7 md:pb-[30px]",
        look.card,
        look.tilt,
      )}
    >
      <div
        data-pop
        aria-hidden="true"
        className={cx(
          "pointer-events-none",
          feature ? "relative w-[136px] flex-none -rotate-6 md:w-[196px]" : "absolute -top-9 right-4 w-[104px] rotate-[8deg] md:-top-[46px] md:right-[18px] md:w-32",
        )}
      >
        <Sprite src={proofIconSheet.src} frames={proofIconSheet.frames} frame={icon} mode="still" alt="" />
      </div>
      <div className={cx("flex min-w-0 flex-1 flex-col gap-3", !feature && "mt-12 md:mt-16")}>
        <p className="flex flex-wrap gap-2">
          <span className={cx("chip font-semibold", look.chip)}>{item.kind}</span>
          <span className="chip bg-transparent font-semibold shadow-[inset_0_0_0_1.5px_currentColor]">{item.year}</span>
        </p>
        <h3
          className={cx(
            "display mt-1 tracking-[-0.01em] text-balance",
            feature ? "text-[2.75rem] md:text-[clamp(3.75rem,5.4vw,5.25rem)]" : "text-[2.5rem] md:text-[3rem]",
            look.headline,
          )}
        >
          {item.headline}
        </h3>
        <p className="text-lg leading-[1.3] font-semibold">{item.sub}</p>
        <p className={cx("text-[0.9375rem] leading-[1.45]", look.issuer)}>{item.issuer}</p>
      </div>
    </li>
  );
}
