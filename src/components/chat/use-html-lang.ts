"use client";

import { useSyncExternalStore } from "react";

import type { Lang } from "@/content/faq";
import { langFromHtml } from "@/lib/chat/client";

// The site's language toggle (F-012) owns <html lang>; the widget only follows it (AC-111, AC-113).
function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  return () => observer.disconnect();
}

const getSnapshot = (): Lang => langFromHtml(document.documentElement.lang);
const getServerSnapshot = (): Lang => "en";

export function useHtmlLang(): Lang {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
