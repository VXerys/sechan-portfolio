// One rhythm for CSS loops and GSAP timelines. globals.css mirrors DRAWING and CAT_OFFSET as custom properties,
// and tokens.test.ts fails if the two drift apart.

// Seconds each drawing of a sprite stays on screen. 0.14 s read as frantic with outfits changing every step
// (owner feedback 2026-12-16), so drawings hold a little longer and each outfit walks two full strides.
export const DRAWING = 0.16;
// The cats walk half a drawing out of step with Sechan, so the three never change pose on the same beat.
export const CAT_OFFSET = -DRAWING / 2;
// Walk strips hold three outfits of four poses each (one stride), in that order.
export const WALK_FRAMES = 12;
export const POSES_PER_OUTFIT = 4;
export const STRIDES_PER_OUTFIT = 2;

// Easing tokens from the Motion board: four curves, used everywhere.
export const POP = { ease: "elastic.out(1, 0.72)", duration: 0.9 } as const;
export const SETTLE = { ease: "power3.out", duration: 0.8, stagger: 0.06 } as const;
export const SCRUB = 0.6;
export const LAND = { ease: "bounce.out", duration: 0.7 } as const;

export const INTRO_SEEN_KEY = "intro-seen";
