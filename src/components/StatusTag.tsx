import type { ProjectStatus } from "@/content/types";
import { statusLabel } from "@/lib/content";

export function StatusTag({ status }: { status: ProjectStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold">
      <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        {ICONS[status]}
      </svg>
      {statusLabel(status)}
    </span>
  );
}

const ICONS: Record<ProjectStatus, React.ReactNode> = {
  live: <circle cx="8" cy="8" r="4.5" fill="currentColor" stroke="none" />,
  soon: (
    <>
      <circle cx="8" cy="8" r="5.5" />
      <path d="M8 5v3.2l2 1.3" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  pending: <path d="M6.7 9.3a2.6 2.6 0 0 0 3.7 0l2-2a2.6 2.6 0 0 0-3.7-3.7l-.6.6M9.3 6.7a2.6 2.6 0 0 0-3.7 0l-2 2a2.6 2.6 0 0 0 3.7 3.7l.6-.6" strokeLinecap="round" />,
  building: (
    <>
      <circle cx="8" cy="8" r="5.5" />
      <path d="M8 2.5a5.5 5.5 0 0 1 0 11z" fill="currentColor" stroke="none" />
    </>
  ),
  internal: (
    <>
      <rect x="3" y="7" width="10" height="6.5" rx="1.5" />
      <path d="M5.25 7V5a2.75 2.75 0 0 1 5.5 0v2" />
    </>
  ),
  personal: (
    <>
      <circle cx="8" cy="5.25" r="2.5" />
      <path d="M3 13.5c.5-2.7 2.5-4 5-4s4.5 1.3 5 4" strokeLinecap="round" />
    </>
  ),
  team: (
    <>
      <circle cx="5.5" cy="5.5" r="2.25" />
      <circle cx="11" cy="6" r="1.75" />
      <path d="M1.5 13c.4-2.4 2-3.5 4-3.5s3.6 1.1 4 3.5M11 9.75c1.9 0 3.1 1 3.5 3" strokeLinecap="round" />
    </>
  ),
};
