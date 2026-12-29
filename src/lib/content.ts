import type { Profile, Project, ProjectGroup, ProjectStatus } from "@/content/types";
import { isHex } from "@/lib/contrast";

const LABELS: Record<ProjectStatus, string> = {
  live: "Live",
  soon: "Launching soon",
  pending: "Link coming soon",
  building: "In progress",
  internal: "Internal",
  personal: "Personal",
  team: "Team project",
};

export function statusLabel(status: ProjectStatus): string {
  return LABELS[status];
}

/** The groups on the home page. */
export const GROUPS: { id: ProjectGroup; title: string; text: string }[] = [
  { id: "apps", title: "Web apps", text: "Tools for people at work. Try them here." },
  { id: "websites", title: "Websites", text: "Sites for companies, clinics and clubs." },
  { id: "bootcamp", title: "Course work", text: "Angular front ends from the Elevate bootcamp." },
  { id: "personal", title: "Personal", text: "My own ideas. More to come." },
];

/** The tabs they are shown in, in order. A tab's id is also its address, such as /#websites. */
export const TABS: { id: string; title: string; groups: ProjectGroup[] }[] = [
  { id: "web-apps", title: "Web apps", groups: ["apps"] },
  { id: "websites", title: "Websites", groups: ["websites"] },
  { id: "personal", title: "Personal & course work", groups: ["personal", "bootcamp"] },
];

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

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Months since year 0, from a month like 2025-08, or from a year, which counts from its January. */
export function months(date: string): number {
  const [, year, month = "01"] = /^(\d{4})(?:-(0[1-9]|1[0-2]))?$/.exec(date) ?? [];
  if (!year) throw new Error(`"${date}" isn't a month like 2025-08 or a year like 2025`);
  return Number(year) * 12 + Number(month) - 1;
}

/** "Aug 2025 – now" */
export function period(from: string, to?: string): string {
  const name = (date: string) => (date.includes("-") ? `${MONTHS[months(date) % 12]} ${date.slice(0, 4)}` : date);
  return `${name(from)} – ${to ? name(to) : "now"}`;
}

/** The projects whose stack names this skill, letter for letter. */
export function projectsUsing(skill: string, projects: Project[]): Project[] {
  return projects.filter((p) => p.stack.includes(skill));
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
    if ((p.status === "soon" || p.status === "pending") && p.url) {
      report(`a "${LABELS[p.status]}" project can't have a link yet; change its status to live first`);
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
    if (p.mock && p.group !== "apps") report("only a web app has room for a recreated screen on the home page");
    if (p.image && !p.image.alt.trim()) report("the image needs alt text");
    if (!isHex(p.color ?? "")) report("needs a color for its card, written like #0f5f66");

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
