export function isShown(el: Element) {
  return el.getClientRects().length > 0;
}

// With Cache Components, Next keeps the page you left in the document, hidden, so an id such as #contact can match
// twice and the first match may be the page nobody sees. This returns the match on screen.
export function findShown(selector: string) {
  return [...document.querySelectorAll<HTMLElement>(selector)].find(isShown) ?? null;
}
