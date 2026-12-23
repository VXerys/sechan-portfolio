---
id: F-012
title: "Cat studio redesign"
type: system-architecture
status: verification
tier: full
owner: "M Sechan Alfarisi"
created: 2026-12-16
last_updated: 2026-12-16
last_verified: 2026-12-16
requirements: [FR-045, FR-046, FR-047, FR-048, FR-049, FR-050, FR-051, FR-052, FR-053, FR-054, FR-055, FR-056, FR-057, FR-058, FR-059]
supersedes: null
---

# System architecture: Cat studio redesign

Decision: ADR-0012 (cat studio visual system). This feature changes no data, route, or trust boundary. It replaces the token set, the fonts, every section's markup, and parts of the motion layer, so the architecture is about where each concern lives and how the three motion layers stay out of each other's way.

## Architecture drivers

- One token source. Every colour, radius, and type role is a named token in `globals.css`; components never carry raw hex (AC-084).
- Complete without motion. Reduced motion and disabled JavaScript show every text and the first drawing of every sprite (AC-145, EC-030).
- Cheap loops. The walk cycles run all the time, so they must cost no JavaScript per frame and no layout or paint.
- F-013 lands on top. The Ask Yuzu section and widget belong to F-013, which rebases over this feature, so F-012 leaves a stable slot and the tokens F-013 needs.
- Weight. Character sprites are the heaviest assets on the page; they must not delay the hero text (NFR-020, NFR-021).

## Context and boundaries

```text
src/app/layout.tsx      fonts (next/font), boot script, SmoothScroll, Intro, Header
src/app/globals.css     @theme tokens, base styles, sprite and boil keyframes
src/app/page.tsx        Hero, Ribbon, About, Work, Build, Experience, Proof, Questions, [#ask slot], Footer
src/components/art/     Sprite, Figure, Sticker, Note        (presentational, no data, no GSAP)
src/components/sections/  one file per section              (props in, markup out)
src/components/motion/  client islands that own GSAP timelines
src/lib/motion/         plugin registration, intro state, timing constants
src/content/            portfolio.ts (+ faq, hours, stickers)  the only source of copy and facts
src/assets/art/         character, cat, and icon art (static imports, hashed)
```

Dependency direction stays `sections -> components -> lib`; `src/content` is imported by `page.tsx` and passed down as props, as today.

## Motion model

Three layers, each owning different properties, so no two systems ever write the same property.

| Layer | Engine | Owns | Examples |
|---|---|---|---|
| Loops | CSS keyframes with `step-end` | `transform` of the sprite strip, `filter` of `.boil` figures | walk cycles, nap, blink, line boil |
| Scroll and entrance | GSAP + ScrollTrigger in `useGSAP` | `transform`, `opacity`, `clip-path`, SVG `stroke-dashoffset` | intro, ribbon speed, About fill, route line, card entrances |
| Scroll engine | Lenis on the GSAP ticker | page scroll position | smooth scroll, off under reduced motion |

- A sprite is a fixed-ratio box with `overflow: hidden` holding one horizontal strip; a keyframe moves the strip by whole frames with `step-end`. Walk sheets hold three outfits of one stride each; the walk keyframes play each outfit's stride twice before the next, so one rule serves every walker and a cycle lasts 24 × 0.16 s = 3.84 s. The cats use the same keyframes with a -0.08 s delay.
- GSAP never touches a sprite strip. Where GSAP moves a character across the screen (intro), it moves the sprite's outer box, and the CSS loop keeps stepping inside it.
- Timing constants (0.16 s per drawing, 0.08 s cat offset, ease tokens from the Motion board) live in `src/lib/motion/timing.ts` and are mirrored into CSS custom properties, so CSS and GSAP use the same numbers.

## Intro

```text
boot script (before paint) -- sessionStorage "intro-seen" or reduced motion? -- yes --> html.intro-skip, hero shown at once
                                    | no
                                    v
Intro client island: walk across cream -> SECHAN pops in -> orange wave lifts (< 3 s) -> finishIntro() -> set "intro-seen"
```

`finishIntro` and `whenIntroDone` in `src/lib/motion/intro-state.ts` stay the contract that sections wait on. The existing 6 s safety timer that removes the `js` class stays.

## Line boil

Three static SVG displacement filters with different seeds sit once in the layout; `.boil` figures cycle through them every 0.16 s. The filter is limited to illustrations, never text, and is off on coarse pointers, under 768 px, and under reduced motion (AC-146). `tech.md` says "animate transform and opacity only"; a stepped filter is neither, so the exception is recorded in ADR-0012 and A-022, and T-066 waits for it.

## Assets

- Art is imported from `src/assets/art/` so the build hashes it and knows its size; boxes keep their aspect ratio before the image arrives (EC-031).
- Sprite strips render through `next/image` with `unoptimized`, because resizing would blur frame edges; other art uses `next/image` with `sizes`.
- Hero sprites load eagerly with `fetchPriority="low"`; everything below the hero is lazy. Fonts are preloaded by `next/font`, so the hero text paints first.
- Every drawing has meaningful alt text, or `alt=""` with `aria-hidden` when it repeats nearby text (NFR-022).

## Cross-feature seams

| Seam | Owner | Contract |
|---|---|---|
| `#ask` section slot between Questions and Footer | F-012 renders nothing there; F-013 fills it | slot is a comment and an anchor id in `page.tsx`; menu item "Ask Yuzu" is added by F-013 |
| Tokens used by the chat widget (paper, ink, orange, espresso, radii 20/36, focus ring) | F-012 | named in `globals.css`; F-013 rebases and swaps its own values for these names |
| Yuzu art (`yuzu-face`, `yuzu-body-rim`) | F-012 ships the files | F-013 imports them from `src/assets/art/` |
| Testimonials (F-006) | unchanged logic | restyled only; `showTestimonials` still filters on the server (BR-008) |

## Failure modes

| Failure | Result |
|---|---|
| JavaScript off or blocked | all text visible, sprites on frame one, no intro, menu reachable as an anchor list in the footer |
| Font request fails | `next/font` fallback metrics keep layout stable; display falls back to a condensed system face |
| Art fails to load | alt text in a box of the right size, no shift |
| GSAP throws before `finishIntro` | the 6 s boot timer removes `js`, content shows |

## Alternatives considered

- Sprites as GSAP timelines: rejected, 36 tweens per cycle on the main thread for something CSS does on the compositor.
- Sprites as video or animated WebP: rejected, no frame control for outfit order, no reduced-motion first frame, and alpha video support is uneven.
- Line boil as a transform jitter: kept as the fallback if A-022 is rejected; it reads as shake rather than hand-drawn lines.
