// Stroke icons drawn on a 20px grid; size and colour come from the parent (currentColor).
type IconProps = { className?: string };

const base = {
  width: 20,
  height: 20,
  viewBox: "0 0 20 20",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
};

export function CloseIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M5 5l10 10M15 5L5 15" />
    </svg>
  );
}

export function NewChatIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M16 10a6 6 0 1 1-1.8-4.3M16 3.5V7h-3.5" />
    </svg>
  );
}

export function SendIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M10 16V4M5 9l5-5 5 5" />
    </svg>
  );
}

export function StopIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <rect x="6" y="6" width="8" height="8" rx="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function CopyIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <rect x="7" y="7" width="9" height="9" rx="2" />
      <path d="M13 4.5H6A1.5 1.5 0 0 0 4.5 6v7" />
    </svg>
  );
}

export function ThumbIcon({ className, down = false }: IconProps & { down?: boolean }) {
  return (
    <svg {...base} className={className} style={down ? { transform: "rotate(180deg)" } : undefined}>
      <path d="M7 9v7H4.5V9H7zm0 0l3-5.5c1.2 0 2 .9 1.8 2L11.4 8H15a1.5 1.5 0 0 1 1.5 1.8l-1 5A1.5 1.5 0 0 1 14 16H7" />
    </svg>
  );
}

export function MailIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <rect x="3" y="5" width="14" height="10" rx="2" />
      <path d="M3.5 6l6.5 5 6.5-5" />
    </svg>
  );
}

export function BackIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M12 5l-5 5 5 5" />
    </svg>
  );
}
