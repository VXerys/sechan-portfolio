// Three displacement filters with different seeds; `.boil` art steps through them so its lines shimmer like a
// hand-redrawn cartoon (ADR-0012). Rendered once in the layout; zero-size and hidden from assistive technology.
export function BoilFilters() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" className="pointer-events-none absolute">
      {[
        ["boil-a", 2],
        ["boil-b", 7],
        ["boil-c", 13],
      ].map(([id, seed]) => (
        <filter key={id} id={String(id)}>
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={2} seed={Number(seed)} />
          <feDisplacementMap in="SourceGraphic" scale={3} />
        </filter>
      ))}
    </svg>
  );
}
