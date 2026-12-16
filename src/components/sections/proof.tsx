import { Note, Scribble } from "@/components/art/note";
import { Sheet } from "@/components/experience/sheet";
import { Scene } from "@/components/motion/scene";
import { ProofCard } from "@/components/proof/proof-card";
import { achievements, notes } from "@/content/portfolio";

// Proof (FR-055): a cream sheet sliding over the end of the espresso Experience chapter, with the five shown
// achievements as tilted cards. Entries marked shown: false (Database Foundations) stay in the content file only (AC-140).
export function Proof() {
  const shown = achievements.filter((item) => item.shown);

  return (
    <Scene id="proof" aria-labelledby="proof-title" tabIndex={-1} className="relative scroll-mt-6 overflow-x-clip bg-espresso">
      <Sheet className="rounded-t-3xl bg-cream px-3.5 pt-14 pb-16 text-ink md:rounded-t-sheet md:px-7 md:pt-[130px] md:pb-[150px]">
        <div className="mx-auto max-w-[1240px]">
          <h2 id="proof-title" data-words className="display mb-20 text-center text-[3.5rem] md:mb-[88px] md:text-[clamp(3.5rem,8vw,8.25rem)]">
            Proof, not{" "}
            <br />
            <span className="text-orange-text">adjectives</span>
          </h2>
          <div className="relative">
            <Note tilt={5} className="absolute -top-[68px] right-1 text-[1.5rem] md:-top-[150px] md:right-[2%] md:text-[1.875rem]">
              {notes.proof}
            </Note>
            <Scribble shape="downLeft" className="absolute -top-[112px] right-[9%] hidden w-[70px] text-ink md:block" />
            <ul className="grid grid-cols-1 gap-y-16 md:grid-cols-2 md:gap-x-7 md:gap-y-[72px] lg:grid-cols-3">
              {shown.map((item, index) => (
                <ProofCard key={item.title} item={item} icon={index} feature={index === 0} />
              ))}
            </ul>
          </div>
        </div>
      </Sheet>
    </Scene>
  );
}
