// Module-level flag so sections that mount after the intro finished run immediately instead of waiting forever.
let done = false;
// True only when the intro actually played in this tab, so the hero runs its entrance after it and never on a reload.
let played = false;

export function markIntroPlayed() {
  played = true;
}

export function introPlayed() {
  return played;
}
const listeners = new Set<() => void>();

export function finishIntro() {
  if (done) return;
  done = true;
  listeners.forEach((listener) => listener());
  listeners.clear();
}

export function whenIntroDone(callback: () => void) {
  if (done) {
    callback();
    return () => {};
  }
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}
