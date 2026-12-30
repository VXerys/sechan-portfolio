import Image from "next/image";

import { RouteLine } from "@/components/build/route-line";
import { Scene } from "@/components/motion/scene";
import { serviceIcons } from "@/content/art";
import { projects, services } from "@/content/portfolio";
import { cx } from "@/lib/cx";

// Canvas layout: the four services zig-zag along the route, each note tilted its own way.
const LAYOUT = [
  { row: "md:justify-end md:pr-[2%]", icon: "-rotate-8 md:h-[104px]", note: "-rotate-3 md:ml-[120px]" },
  { row: "md:justify-start md:pl-[1%]", icon: "rotate-6 md:h-24", note: "rotate-[2.5deg] md:mr-[140px]" },
  { row: "md:justify-end md:pr-[4%]", icon: "-rotate-5 md:h-[100px]", note: "-rotate-2 md:ml-[160px]" },
  { row: "md:justify-start md:pl-[6%]", icon: "rotate-7 md:h-24", note: "rotate-3 md:ml-[100px]" },
];

// What I can build (FR-053): four services, each with a drawn icon, its line, and the case studies that prove it.
export function Build() {
  const titleOf = (slug: string) => {
    const project = projects.find((item) => item.slug === slug);
    return project?.card?.title ?? project?.title ?? slug;
  };

  return (
    <Scene id="build" aria-labelledby="build-title" tabIndex={-1} className="relative scroll-mt-6 overflow-x-clip px-3.5 pt-2 pb-28 md:px-7 md:pt-10 md:pb-[220px]">
      <h2 id="build-title" data-words className="display mb-6 text-center text-[3rem] md:mb-10 md:text-[clamp(3.5rem,8vw,8.25rem)]">
        What I can{" "}
        <br />
        build for you
      </h2>
      <div className="relative mx-auto max-w-[1300px]">
        <RouteLine />
        <ul className="relative flex flex-col gap-7 md:gap-[70px]">
          {services.map((service, index) => {
            const [first, ...rest] = service.title.split(" ");
            const layout = LAYOUT[index];
            return (
              <li key={service.id} data-rise className={cx("flex", index % 2 ? "justify-start" : "justify-end", layout.row)}>
                <div className="flex flex-col items-center">
                  <h3 className="display flex items-center gap-2.5 text-[2.5rem] leading-[0.9] text-orange-text md:gap-5 md:text-[clamp(3.5rem,7vw,7rem)]">
                    {/* The spaces keep the heading's text "Mobile apps" for screen readers; flex layout ignores them. */}
                    {first}{" "}
                    <Image src={serviceIcons[service.id]} alt="" unoptimized className={cx("boil h-[46px] w-auto", layout.icon)} />
                    {" "}{rest.join(" ")}
                  </h3>
                  <p
                    className={cx(
                      "mt-1 max-w-[300px] rounded-[26px] border-2 border-orange bg-paper px-[18px] py-3 text-sm leading-[1.45] md:-mt-1.5 md:max-w-[420px] md:rounded-[40px] md:border-[2.5px] md:px-7 md:py-[18px] md:text-[1.0625rem]",
                      layout.note,
                    )}
                  >
                    {service.text}{" "}
                    <br />
                    <b className="font-semibold">{service.projects.map(titleOf).join(" · ")}</b>
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </Scene>
  );
}
