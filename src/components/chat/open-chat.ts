// How the page opens Yuzu's panel. The widget lives in the layout and sections are separate islands, so a request
// goes through this module instead of React context.
export type ChatRequest = { faqId?: string; question?: string };

// What the widget hands the panel; the key tells two identical requests apart.
export type PanelRequest = ChatRequest & { key: number };

type Listener = (request: ChatRequest) => void;

let listener: Listener | null = null;
// A click can land before the widget has hydrated; the last one is replayed as soon as it listens.
let waiting: ChatRequest | null = null;

export function openChat(request: ChatRequest = {}) {
  if (listener) listener(request);
  else waiting = request;
}

export function onOpenChat(next: Listener) {
  listener = next;
  if (waiting) {
    const request = waiting;
    waiting = null;
    next(request);
  }
  return () => {
    if (listener === next) listener = null;
  };
}
