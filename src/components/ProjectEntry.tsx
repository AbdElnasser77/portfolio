import { StatusTag } from "@/components/StatusTag";
import { Mock } from "@/components/mocks";
import type { Project } from "@/content/types";

export const workPath = (p: Project) => `/work/${p.slug}/`;

/** "https://www.example.com/" becomes "example.com", so visitors see where a link goes. */
export const shortUrl = (url: string) => new URL(url).hostname.replace(/^www\./, "");

export function ProjectLinks({ project, caseLink = true }: { project: Project; caseLink?: boolean }) {
  const showCase = caseLink && project.caseStudy;
  if (!showCase && !project.url && !project.repo) return null;
  return (
    <ul className="-mx-2 flex flex-wrap font-semibold">
      {project.url && (
        <li>
          <a href={project.url} className="link block px-2 py-2 wrap-anywhere">
            Visit {shortUrl(project.url)}
          </a>
        </li>
      )}
      {showCase && (
        <li>
          <a href={workPath(project)} className="link block px-2 py-2">
            How I built it<span className="sr-only">: {project.name}</span>
          </a>
        </li>
      )}
      {project.repo && (
        <li>
          <a href={project.repo} className="link block px-2 py-2">
            Source code
          </a>
        </li>
      )}
    </ul>
  );
}

function Picture({ project }: { project: Project }) {
  if (!project.image) return null;
  const { src, alt, width, height } = project.image;
  return (
    <div className="overflow-hidden rounded-xl p-[6%] pb-0" style={{ background: project.tint ?? "var(--color-panel)" }}>
      {/* The site is exported as static files, so there is no image server to resize these. */}
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
        className="h-auto w-full rounded-t-md shadow-[0_2px_24px_rgb(14_20_32/0.18)]"
      />
    </div>
  );
}

/** The note is explained in the case study, so it only appears here when there isn't one. */
function Facts({ project }: { project: Project }) {
  return (
    <div className="space-y-2 text-[0.9375rem] text-soft">
      <p className="max-w-[56ch]">{project.role}</p>
      <p>{project.stack.join(", ")}</p>
      {!project.caseStudy && project.note && <p>{project.note}</p>}
    </div>
  );
}

function Heading({ project, className }: { project: Project; className: string }) {
  return (
    <div>
      <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.9375rem] text-soft">
        <StatusTag status={project.status} />
        <span>
          {project.kind}, {project.year}
        </span>
      </p>
      <h3 className={`heading mt-2 ${className}`}>{project.name}</h3>
    </div>
  );
}

/** Internal project: the recreated screen takes the full width, since it stands in for a visit. */
export function WideEntry({ project }: { project: Project }) {
  return (
    <article>
      <div className="grid gap-x-12 gap-y-5 md:grid-cols-[5fr_7fr]">
        <Heading project={project} className="text-3xl md:text-[2.5rem]" />
        <div className="space-y-3">
          <p className="max-w-[60ch] text-lg">{project.summary}</p>
          <Facts project={project} />
          <ProjectLinks project={project} />
        </div>
      </div>
      {project.mock && (
        <div className="mt-8">
          <Mock id={project.mock} />
        </div>
      )}
    </article>
  );
}

/** Live project: a large picture beside the text. */
export function SplitEntry({ project }: { project: Project }) {
  return (
    <article className="grid items-center gap-x-12 gap-y-6 md:grid-cols-[7fr_5fr]">
      <Picture project={project} />
      <div className="space-y-4">
        <Heading project={project} className="text-3xl md:text-4xl" />
        <p className="max-w-[56ch]">{project.summary}</p>
        <Facts project={project} />
        <ProjectLinks project={project} />
      </div>
    </article>
  );
}

export function CardEntry({ project }: { project: Project }) {
  return (
    <article className="space-y-4">
      <Picture project={project} />
      <Heading project={project} className="text-2xl" />
      <p className="max-w-[56ch]">{project.summary}</p>
      <Facts project={project} />
      <ProjectLinks project={project} />
    </article>
  );
}
