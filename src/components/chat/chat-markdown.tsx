import type { CSSProperties, MouseEvent, ReactNode } from "react";

import { parseMarkdown, type Inline } from "@/lib/chat/client";

function renderInline(items: Inline[], onAnchor: (event: MouseEvent<HTMLAnchorElement>, href: string) => void): ReactNode[] {
  return items.map((item, index) => {
    if (item.type === "strong") return <strong key={index} className="font-semibold">{item.value}</strong>;
    if (item.type === "link") {
      const external = item.href.startsWith("https://");
      return (
        <a
          key={index}
          href={item.href}
          className="underline decoration-1 underline-offset-2 hover:decoration-2"
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          onClick={item.href.startsWith("#") ? (event) => onAnchor(event, item.href) : undefined}
        >
          {item.value}
        </a>
      );
    }
    return <span key={index}>{item.value}</span>;
  });
}

// Renders the answer as React text nodes only; `reveal` staggers blocks in for answers that just arrived.
export function ChatMarkdown({
  text,
  reveal,
  onAnchor,
}: {
  text: string;
  reveal: boolean;
  onAnchor: (event: MouseEvent<HTMLAnchorElement>, href: string) => void;
}) {
  const blocks = parseMarkdown(text);
  const style = (index: number) => (reveal ? ({ "--i": index } as CSSProperties) : undefined);
  return (
    <div className={`space-y-2 ${reveal ? "chat-reveal" : ""}`}>
      {blocks.map((block, index) => {
        if (block.type === "p") {
          return (
            <p key={index} style={style(index)}>
              {renderInline(block.inlines, onAnchor)}
            </p>
          );
        }
        const List = block.type;
        return (
          <List key={index} style={style(index)} className={`space-y-1 pl-5 ${block.type === "ul" ? "list-disc" : "list-decimal"}`}>
            {block.items.map((item, itemIndex) => (
              <li key={itemIndex}>{renderInline(item, onAnchor)}</li>
            ))}
          </List>
        );
      })}
    </div>
  );
}
