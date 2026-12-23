import Link from "next/link";

import type { TestimonialView } from "@/lib/testimonials";

type Props = { quote: TestimonialView; className?: string };

// Takes an already filtered view (BR-008) and has no hooks, so the server-rendered case study passes it straight in.
// Styled for light panels: the quote marks are large enough for orange text (BR-020).
export function ProjectQuote({ quote, className }: Props) {
  if (!quote.excerpt) return null;
  return (
    <figure className={className}>
      <blockquote lang={quote.lang} className="text-2xl leading-snug font-medium md:text-[2rem]">
        <span aria-hidden="true" className="text-orange-text">
          “
        </span>
        {quote.excerpt}
        <span aria-hidden="true" className="text-orange-text">
          ”
        </span>
      </blockquote>
      {/* Gap instead of a left margin, so the link starts flush when it wraps under a long attribution. */}
      <figcaption className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-base leading-snug">
        <span>
          <span className="font-semibold">{quote.person}</span>
          {quote.detail && <span className="text-muted">, {quote.detail}</span>}
        </span>
        <Link href="/#testimonials" className="pill min-h-11 bg-paper">
          Read in full
        </Link>
      </figcaption>
    </figure>
  );
}
