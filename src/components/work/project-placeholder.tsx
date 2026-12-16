import type { Project } from "@/content/portfolio";

// Stands in for a project with no cleared screenshot (AC-003): a labelled typographic cover built only from the
// project's own facts, so it never imitates a real interface. Centred with room at the corners for the frame's chips.
// Hook-free, so the client media frame can render it too.
export function ProjectPlaceholder({ project }: { project: Project }) {
  return (
    <div
      role="img"
      aria-label={`${project.title}, no screenshot`}
      className="flex size-full flex-col items-center justify-center gap-2 bg-oat px-6 py-11 text-center md:gap-5 md:py-20"
    >
      <span className="label text-muted">No screenshot</span>
      <p className="display text-[clamp(2.75rem,10vw,8.5rem)] text-orange-text">{project.title}</p>
      {/* Phones drop the stack: a 16:10 frame at 360 px has room for one line between the corner chips. */}
      <p className="text-sm font-medium text-ink-soft md:text-base">
        {project.category}
        <span className="hidden md:inline"> · {project.stack.slice(0, 3).join(" · ")}</span>
      </p>
    </div>
  );
}
