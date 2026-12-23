"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

import { ArrowUpRight } from "@/components/art/icons";
import { ListingStrip } from "@/components/sections/listing-strip";
import { ProjectPlaceholder } from "@/components/work/project-placeholder";
import { listingNotice } from "@/content/listing-copy";
import { listings } from "@/content/listings";
import type { Project } from "@/content/portfolio";
import { projectMedia } from "@/content/media";
import { cx } from "@/lib/cx";
import { gsap, MOTION_OK, useGSAP } from "@/lib/motion/gsap";
import { POP, SCRUB } from "@/lib/motion/timing";

// Plays only while at least a third of the frame is on screen, so an off-screen loop never costs CPU or battery.
// preload="none" keeps the file off the network until the frame first comes into view. Reduced motion keeps the poster.
function LoopVideo({ src, type, poster, label }: { src: string; type: string; poster: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || !window.matchMedia(MOTION_OK).matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.35 },
    );
    observer.observe(video);
    return () => {
      observer.disconnect();
      // Next keeps the page we left in the DOM, and hiding it does not stop its media.
      video.pause();
    };
  }, []);

  return (
    <video ref={ref} aria-label={label} poster={poster} muted loop playsInline preload="none" className="absolute inset-0 size-full object-cover object-left-top">
      <source src={src} type={type} />
    </video>
  );
}

export function ProjectMedia({ project }: { project: Project }) {
  const frame = useRef<HTMLDivElement>(null);
  const media = projectMedia[project.slug];
  const link = project.links[0];
  const listing = listings[project.slug];

  useGSAP(
    () => {
      const el = frame.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        // The frame grows to full size while it travels up the viewport. Scale only, so composed covers stay whole
        // and the scrub never touches layout.
        gsap.fromTo(el, { scale: 0.92 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 35%", scrub: SCRUB } });
        gsap.from(el.querySelector("[data-year]"), { scale: 0.4, autoAlpha: 0, ...POP, scrollTrigger: { trigger: el, start: "top 80%", once: true } });
      });
      return () => mm.revert();
    },
    { scope: frame },
  );

  const visual = (
    <div
      ref={frame}
      className="relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-oat md:rounded-3xl"
      style={media ? { background: media.background } : undefined}
    >
      {media ? (
        <div className={cx("absolute inset-0", !media.composed && "transition-transform duration-1000 ease-[var(--ease-settle)] group-hover:scale-[1.04]")}>
          {media.video ? (
            <LoopVideo src={media.video.src} type={media.video.type} poster={media.src.src} label={media.alt} />
          ) : (
            <Image
              src={media.src}
              alt={media.alt}
              fill
              // The frame sits right under each case study's opening, so it should not wait for lazy loading.
              loading="eager"
              sizes="(min-width: 1440px) 1330px, 96vw"
              placeholder="blur"
              className={media.fit === "cover" ? "object-cover object-left-top" : "object-contain p-[6%]"}
            />
          )}
        </div>
      ) : (
        <ProjectPlaceholder project={project} />
      )}
      <span data-year className="chip absolute top-3 right-3 z-10 bg-paper md:top-4 md:right-4">
        {project.year}
      </span>
      {link && (
        <span aria-hidden="true" className="chip absolute bottom-3 left-3 z-10 gap-1.5 bg-paper md:bottom-4 md:left-4">
          {link.label}
          <ArrowUpRight size={14} />
        </span>
      )}
    </div>
  );

  const linked = link ? (
    <a href={link.href} target="_blank" rel="noopener noreferrer" className="group block rounded-lg md:rounded-3xl" aria-label={`${project.title}: ${link.label} (opens in a new tab)`}>
      {visual}
    </a>
  ) : (
    visual
  );
  if (!listing) return linked;
  return (
    <div>
      {linked}
      <ListingStrip title={project.title} slides={listing.slides} label={listing.label} notice={listingNotice(listing, project.client !== null)} />
    </div>
  );
}
