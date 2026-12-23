// The few colours JavaScript needs as values (browser theme colour, media backdrops). They mirror the @theme tokens
// in globals.css, and tokens.test.ts fails if a value here drifts from its token.
export const COLOR = {
  blush: "#f8e5df",
  cream: "#f6ede6",
  paper: "#fffaf6",
  espresso: "#1f1713",
} as const;
