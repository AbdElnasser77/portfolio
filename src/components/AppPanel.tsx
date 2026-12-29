import { ProjectLinks } from "@/components/ProjectCard";
import { StatusTag } from "@/components/StatusTag";
import { Mock } from "@/components/mocks";
import type { Project } from "@/content/types";
import { textOn } from "@/lib/contrast";

/** The main projects: a solid block as wide as the page, with a small copy of the app to try inside it. */
export function AppPanel({ project }: { project: Project }) {
  const { slug, name, color, status, summary, role, stack, mock } = project;
  return (
    <article
      id={slug}
      data-tray
      data-motion="panel"
      className="grid scroll-mt-6 break-inside-avoid gap-x-12 gap-y-8 rounded-2xl p-4 sm:p-8 lg:grid-cols-[1fr_2fr] lg:p-10"
      style={{ background: color, color: textOn(color) }}
    >
      <div className="@container flex min-w-0 flex-col">
        <h4 className="display text-[clamp(2.5rem,18cqw,3.75rem)]">{name}</h4>
        <p className="mt-5 max-w-[46ch] text-lg">{summary}</p>
        <div className="mt-5 max-w-[60ch] space-y-2 text-[0.9375rem]">
          <p>{role}</p>
          <p>{stack.join(", ")}</p>
        </div>
        <div className="mt-6 lg:mt-auto lg:pt-6">
          <StatusTag status={status} />
          <ProjectLinks project={project} />
        </div>
      </div>
      {mock && (
        <div className="min-w-0">
          <Mock id={mock} bare />
        </div>
      )}
    </article>
  );
}
