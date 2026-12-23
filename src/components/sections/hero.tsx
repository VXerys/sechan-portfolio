import { ArrowUpRight } from "@/components/art/icons";
import { Note, Scribble } from "@/components/art/note";
import { Sprite } from "@/components/art/sprite";
import { Sticker } from "@/components/art/sticker";
import { Scene } from "@/components/motion/scene";
import { Header } from "@/components/site/header";
import type { MenuLink } from "@/components/site/menu";
import { art } from "@/content/art";
import { availabilityList, heroStickers, hours, notes, profile } from "@/content/portfolio";

type Props = { mailto: string | null; nav: MenuLink[]; sections: MenuLink[]; elsewhere: MenuLink[] };

// Two hand-drawn orange loops framing the hero on wide screens; decorative only.
function Squiggles() {
  return (
    <>
      <svg viewBox="0 0 260 620" aria-hidden="true" className="pointer-events-none absolute top-[130px] -left-20 hidden h-[420px] w-[176px] stroke-orange xl:block">
        <path d="M-20 40 C 120 10, 210 120, 160 220 C 120 300, 30 280, 50 210 C 70 140, 200 170, 210 300 C 220 430, 60 470, 20 600" fill="none" strokeWidth={22} strokeLinecap="round" />
      </svg>
      <svg viewBox="0 0 260 620" aria-hidden="true" className="pointer-events-none absolute top-[80px] -right-16 hidden h-[440px] w-[184px] stroke-orange xl:block">
        <path d="M280 60 C 150 40, 60 150, 110 250 C 150 330, 240 300, 220 230 C 200 160, 70 200, 60 330 C 50 450, 200 500, 250 610" fill="none" strokeWidth={22} strokeLinecap="round" />
      </svg>
    </>
  );
}

// Hero (FR-048): who, what, availability and both actions above the fold (AC-089); Sechan and both cats walk in
// place on the hero's bottom edge, which is where the stack ribbon begins (BR-021).
export function Hero({ mailto, nav, sections, elsewhere }: Props) {
  return (
    <Scene id="top" entrance="intro" aria-labelledby="hero-title" tabIndex={-1} className="relative overflow-x-clip bg-blush px-3.5 pt-3.5 md:px-7 md:pt-6">
      <Squiggles />
      <Header nav={nav} sections={sections} elsewhere={elsewhere} mailto={mailto} hours={hours} />

      <div className="relative mx-auto mt-10 flex max-w-[1240px] flex-col items-center gap-5 md:mt-14">
        <p data-rise className="label max-w-[19rem] text-center md:max-w-none">
          {profile.name} · {profile.role}
        </p>
        <div className="relative">
          <h1 id="hero-title" data-lift className="display text-center text-[3.125rem] text-orange-text md:text-[clamp(3.5rem,7vw,7.75rem)] xl:text-[clamp(3.5rem,7.6vw,7.75rem)]">
            {profile.headline}
          </h1>
          <Sticker tone="ink" tilt={-6} className="right-2 -bottom-12 lg:-top-12 lg:right-[-2%] lg:bottom-auto">
            {heroStickers.primary}
          </Sticker>
          <Sticker tone="yellow" tilt={4} className="-bottom-7 left-[3%] hidden md:inline-flex">
            {heroStickers.stack}
          </Sticker>
        </div>
      </div>

      {/* Below 1024 px the copy and actions sit in the flow above the walkers; from 1024 px they flank them. */}
      <div className="relative mx-auto mt-[4.5rem] flex max-w-[34rem] flex-col items-center gap-5 text-center lg:hidden">
        <p data-rise className="text-base leading-normal md:text-lg">
          {profile.intro.split(". ")[0]}.
        </p>
        <div data-rise className="flex flex-wrap justify-center gap-2">
          {mailto && (
            <a href={mailto} className="talk">
              Start a project
              <span className="arrow arrow-turn">
                <ArrowUpRight size={16} />
              </span>
            </a>
          )}
          <a href="#work" className="pill">
            See work
          </a>
        </div>
      </div>

      <div className="relative mx-auto mt-6 h-[340px] max-w-[1384px] md:h-[480px] lg:mt-6 lg:h-[clamp(520px,47vw,680px)]">
        <div data-rise className="absolute top-[110px] left-0 hidden w-[340px] flex-col items-start gap-5 lg:flex">
          <p className="text-lg leading-normal">{profile.intro.split(". ")[0]}.</p>
          <div className="flex flex-col items-start gap-2.5">
            {mailto && (
              <a href={mailto} className="talk">
                Start a project
                <span className="arrow arrow-turn">
                  <ArrowUpRight />
                </span>
              </a>
            )}
            <a href="#work" className="pill min-h-[3.25rem]">
              See selected work
            </a>
          </div>
        </div>

        <div data-rise className="absolute top-[110px] right-0 hidden w-[320px] lg:block">
          <div className="flex rotate-2 flex-col gap-3 rounded-xl bg-paper px-6 pt-5.5 pb-6 shadow-[var(--shadow-card)]">
            <span className="label text-muted">Open to</span>
            {availabilityList.map((item) => (
              <span key={item.label} className="flex items-center justify-between gap-3 text-lg font-semibold">
                {item.label}
                {item.first && <span className="chip bg-orange text-ink">First</span>}
              </span>
            ))}
            <span className="text-[0.9375rem] text-muted">Based in {hours.place.split(",")[0]} · remote or hybrid</span>
          </div>
        </div>

        <div className="drift absolute bottom-0 -left-4.5 w-32 md:left-0 md:w-[200px] lg:left-[1%] lg:w-[clamp(200px,20vw,290px)]" style={{ animationDelay: "-1.2s" }}>
          <Sprite src={art.greyWalk.src} frames={12} alt={art.greyWalk.alt} late boil eager />
        </div>
        <div className="absolute bottom-0 left-1/2 w-[200px] -translate-x-1/2 md:w-[280px] lg:w-[clamp(300px,27vw,390px)]">
          <Sprite src={art.sechanWalk.src} frames={12} alt={art.sechanWalk.alt} boil eager />
        </div>
        <div className="drift absolute -right-4.5 bottom-0.5 w-32 md:right-0 md:w-[200px] lg:right-[1%] lg:w-[clamp(200px,20vw,290px)]" style={{ animationDelay: "-3.4s" }}>
          <Sprite src={art.yuzuWalk.src} frames={12} alt={art.yuzuWalk.alt} late boil eager />
        </div>

        <Note tilt={-6} className="absolute top-11 left-2.5 text-[1.375rem] md:left-[calc(50%-17rem)] md:text-[1.875rem] lg:top-[34px] lg:left-[calc(50%-330px)]">
          {notes.me}
        </Note>
        <Scribble shape="right" className="absolute top-[72px] left-11 w-14 text-ink md:left-[calc(50%-11rem)] lg:top-[52px] lg:left-[calc(50%-222px)] lg:w-[90px]" />
        {/* Only where the gap between the Open to card and the cats fits a note and its arrow. */}
        <Note tilt={-5} className="absolute right-[60px] bottom-[300px] hidden min-[1400px]:block">
          {notes.cats}
        </Note>
        <Scribble shape="down" className="absolute right-[150px] bottom-[240px] hidden w-[70px] text-ink min-[1400px]:block" />
      </div>
    </Scene>
  );
}
