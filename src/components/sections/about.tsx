import { Sticker } from "@/components/art/sticker";
import { Scene } from "@/components/motion/scene";
import { WordFill } from "@/components/motion/word-fill";
import { aboutStickers, education, hours, profile, projects } from "@/content/portfolio";

const TONES = ["orange", "ink", "yellow"] as const;

// About (FR-051): the "how I work" line from profile.manifesto, filled while scrolling, with its three habits as
// stickers and three facts as pills.
export function About() {
  const words = [
    ...profile.manifesto.text.split(" ").map((text) => ({ text, accent: false })),
    ...profile.manifesto.accent.split(" ").map((text) => ({ text, accent: true })),
  ];
  const marketivRole = projects.find((project) => project.slug === "marketiv")?.role.replace("&", "and");
  const pills = [
    { label: "Study", value: `Informatics, ${education.institution} · GPA ${education.gpa}` },
    ...(marketivRole ? [{ label: "Now", value: `${marketivRole} at Marketiv` }] : []),
    { label: "Based in", value: `${hours.place.split(",")[0]} · remote or hybrid` },
  ];

  return (
    <Scene id="about" aria-labelledby="about-title" tabIndex={-1} className="flex scroll-mt-6 flex-col items-center overflow-x-clip gap-10 px-4 pt-14 pb-16 md:gap-14 md:px-7 md:pt-[120px] md:pb-[150px]">
      <h2 id="about-title" data-rise className="label">
        A bit about me
      </h2>
      <div className="relative max-w-[1180px]">
        <WordFill words={words} className="display text-center text-[2.125rem] leading-none tracking-[-0.01em] normal-case md:text-[clamp(2.25rem,4.6vw,4.25rem)] md:leading-[1.02]" />
        {aboutStickers.map((text, index) => (
          <Sticker
            key={text}
            tone={TONES[index]}
            tilt={[-7, 6, -3][index]}
            className={
              [
                "-top-9 left-0 text-sm md:-top-[34px] md:left-[-1%] md:text-base",
                "-top-10 right-[-5%] hidden md:inline-flex",
                "-bottom-12 left-[12%] text-sm md:-bottom-[58px] md:text-base",
              ][index]
            }
          >
            {text}
          </Sticker>
        ))}
      </div>
      <ul data-rise className="mt-3 flex max-w-[1120px] flex-wrap justify-center gap-2 md:gap-3">
        {pills.map((pill) => (
          <li key={pill.label} className="pill min-h-12 text-base md:min-h-14 md:text-[1.0625rem]">
            <b className="font-semibold">{pill.label}</b>
            <span className="whitespace-normal">{pill.value}</span>
          </li>
        ))}
      </ul>
    </Scene>
  );
}
