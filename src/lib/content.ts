import type { Profile, Project, ProjectStatus } from "@/content/types";

const LABELS: Record<ProjectStatus, string> = {
  live: "Live",
  soon: "Launching soon",
  internal: "Internal",
  personal: "Personal",
  team: "Team project",
};

export function statusLabel(status: ProjectStatus): string {
  return LABELS[status];
}

export interface ContactLink {
  label: string;
  href: string;
}

/** The contact links to show. Anything left empty in the profile is skipped. */
export function contactLinks(profile: Profile): ContactLink[] {
  const email = profile.email.trim();
  return [
    { label: "Email", href: email && `mailto:${email}` },
    { label: "LinkedIn", href: profile.linkedin.trim() },
    { label: "GitHub", href: profile.github.trim() },
    { label: "CV", href: profile.cv.trim() },
  ].filter((link) => link.href);
}

/** Every rule the projects break, in plain words. Empty when all is well. */
export function problemsWith(projects: Project[]): string[] {
  const problems: string[] = [];
  const slugOwner = new Map<string, string>();

  for (const p of projects) {
    const report = (message: string) => problems.push(`${p.name}: ${message}`);

    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug)) {
      report(`the slug "${p.slug}" may only use lowercase letters, numbers and dashes`);
    }
    const owner = slugOwner.get(p.slug);
    if (owner) report(`the slug "${p.slug}" is already used by ${owner}`);
    else slugOwner.set(p.slug, p.name);

    if (p.status === "live" && !p.url?.startsWith("https://")) {
      report("a live project needs an https:// link");
    }
    if (p.status === "soon" && p.url) {
      report("a launching soon project can't have a link yet; change its status to live first");
    }
    if (p.status === "internal") {
      if (p.url) report("an internal project can't have a link");
      if (p.repo) report("an internal project can't link to its source code");
      if (!p.caseStudy) report("an internal project needs a case study, since nobody can open it");
      if (!p.note?.trim()) report("an internal project needs a note saying why there is no demo");
    }
    if (p.status === "team" && !/team/i.test(p.role)) {
      report("the role must say this was a team project");
    }
    if (p.image && !p.image.alt.trim()) report("the image needs alt text");

    const diagram = p.caseStudy?.diagram;
    if (diagram) {
      const ids = new Set(diagram.nodes.map((n) => n.id));
      for (const edge of diagram.edges) {
        for (const end of [edge.from, edge.to]) {
          if (!ids.has(end)) report(`the diagram points at "${end}", which doesn't exist`);
        }
      }
    }
  }
  return problems;
}
