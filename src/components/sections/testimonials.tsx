import { Scene } from "@/components/motion/scene";
import type { Project } from "@/content/portfolio";
import type { TestimonialView } from "@/lib/testimonials";
import { cx } from "@/lib/cx";

const CARD_TONES = ["bg-paper", "bg-yellow", "bg-sand"];

type Props = { testimonials: TestimonialView[]; projects: Project[] };

// Renders nothing until someone has approved a quote (A-003, EC-033); an empty section would read as missing proof.
// The list arrives already filtered on the server (BR-008).
export function Testimonials({ testimonials, projects }: Props) {
  if (testimonials.length === 0) return null;
  const titleFor = (slug: string | null) => projects.find((project) => project.slug === slug)?.title ?? null;

  return (
    <Scene id="testimonials" aria-labelledby="testimonials-title" className="px-3.5 pb-20 md:px-7 md:pb-32">
      <div className="mx-auto max-w-[1384px]">
        <p data-rise className="label">
          Kind words
        </p>
        <h2 id="testimonials-title" data-words className="display mt-4 text-[3.5rem] md:text-[clamp(4rem,8vw,8rem)]">
          In their words
        </h2>
        <ul className="mt-10 grid gap-5 md:grid-cols-2 md:gap-7">
          {testimonials.map((item, index) => {
            const project = titleFor(item.projectSlug);
            return (
              <li key={item.key} data-rise className={cx("rounded-3xl p-7 md:p-9", CARD_TONES[index % CARD_TONES.length], index % 2 ? "md:rotate-1" : "md:-rotate-1")}>
                <figure className="flex h-full flex-col gap-6">
                  <blockquote lang={item.lang} className="text-xl leading-snug font-medium md:text-2xl">
                    “{item.text}”
                  </blockquote>
                  {item.original && (
                    <details className="text-sm text-muted">
                      <summary className="cursor-pointer">Original in {item.original.languageName}</summary>
                      <p lang={item.original.lang} className="mt-2">
                        {item.original.text}
                      </p>
                    </details>
                  )}
                  <figcaption className="mt-auto flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{item.person}</span>
                    {item.detail && <span className="text-muted">{item.detail}</span>}
                    {project && <span className="chip bg-ink text-paper">{project}</span>}
                  </figcaption>
                </figure>
              </li>
            );
          })}
        </ul>
      </div>
    </Scene>
  );
}
