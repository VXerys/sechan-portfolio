import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Caveat, Inter_Tight, Jost } from "next/font/google";

import { BoilFilters } from "@/components/art/boil-filters";
import { ChatWidget } from "@/components/chat/chat-widget";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { profile, siteUrl } from "@/content/portfolio";
import { INTRO_SEEN_KEY } from "@/lib/motion/timing";
import { COLOR } from "@/lib/tokens";
import "./globals.css";

// Condensed display face: the width axis drives the poster headings (font-stretch 75%), opsz keeps large sizes tight.
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  display: "swap",
});

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
  display: "swap",
});

// The wordmark and hand notes use one weight each, so only that file is downloaded.
const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: "500",
  display: "swap",
});

// Not preloaded: Chrome holds the first paint until preloaded fonts arrive, and the notes are absolutely placed
// decorations, so swapping their face later moves nothing else.
const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: "700",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  // Resolves relative metadata URLs (icons, Open Graph) to the live domain instead of localhost or a preview URL.
  metadataBase: new URL(siteUrl),
  title: `${profile.name} | ${profile.role}`,
  description: profile.intro,
  authors: [{ name: profile.name, url: siteUrl }],
  alternates: { canonical: "/" },
  openGraph: {
    title: `${profile.name} | Portfolio`,
    description: profile.intro,
    url: "/",
    siteName: profile.name,
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: COLOR.blush,
};

// Runs before paint. Marks JS as available; skips the intro when it already played in this tab, motion is reduced
// (AC-092), or the visit is a deep link (another page, or a #section that the curtain would scroll away from), and
// only then takes over scroll restoration. If the intro never starts (script error), the curtain is dropped so
// content always shows.
const bootScript = `(function(){var d=document.documentElement;d.classList.add('js');var skip=false;try{skip=sessionStorage.getItem('${INTRO_SEEN_KEY}')==='1'}catch(e){}if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)skip=true;if(skip||location.pathname!=='/'||location.hash){d.classList.add('intro-skip')}else{if('scrollRestoration' in history){history.scrollRestoration='manual'}setTimeout(function(){if(!d.dataset.intro){d.classList.add('intro-skip')}},6000)}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${interTight.variable} ${jost.variable} ${caveat.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      {/* Positioned, so the chat launcher's dock can span the whole page. */}
      <body className="relative">
        <BoilFilters />
        <SmoothScroll />
        {children}
        <ChatWidget />
      </body>
    </html>
  );
}
