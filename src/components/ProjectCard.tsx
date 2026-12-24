import { StatusTag } from "@/components/StatusTag";
import type { Project } from "@/content/types";
import { textOn } from "@/lib/contrast";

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
            See how I built it<span className="sr-only">: {project.name}</span>
          </a>
        </li>
      )}
      {project.repo && (
        <li>
          <a href={project.repo} className="link block px-2 py-2">
            Source code<span className="sr-only">: {project.name}</span>
          </a>
        </li>
      )}
    </ul>
  );
}

/** One solid block in the project's colour. Without a picture, the name takes its place in large letters. */
export function ProjectCard({ project }: { project: Project }) {
  const { slug, name, image, color, kind, year, summary, role, stack, note, status } = project;
  return (
    <article
      id={slug}
      data-tray
      className="@container flex h-full scroll-mt-6 flex-col rounded-2xl p-[clamp(1rem,5cqw,1.5rem)]"
      style={{ background: color, color: textOn(color) }}
    >
      {image && (
        // The site is exported as static files, so there is no image server to resize these.
        <img
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="aspect-video h-auto w-full rounded-lg object-cover object-top"
        />
      )}
      <h4 className={image ? "heading mt-5 text-[1.75rem]" : "display flex aspect-video items-end text-[15.500cqw] leading-[0.96]"}>{name}</h4>
      <p className={image ? "mt-1" : "mt-5"}>
        {kind}, {year}
      </p>
      <p className="mt-4 text-[1.0625rem] font-medium">{summary}</p>
      <div className="mt-4 space-y-2 text-[0.9375rem]">
        <p>{role}</p>
        <p>{stack.join(", ")}</p>
        {note && <p>{note}</p>}
      </div>
      <div className="mt-auto pt-5">
        <StatusTag status={status} />
        <ProjectLinks project={project} />
      </div>
    </article>
  );
}
