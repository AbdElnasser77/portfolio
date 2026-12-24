/** "pending" means its link is still to come, "building" that it isn't finished. */
export type ProjectStatus = "live" | "soon" | "pending" | "building" | "internal" | "personal" | "team";

/** The home page shows one group after another. */
export type ProjectGroup = "websites" | "apps" | "bootcamp" | "personal";

/** Recreated screens, drawn as components in src/components/mocks. */
export type MockId = "inbox" | "flow" | "sender" | "day";

export interface ProjectImage {
  /** Path under public/, starting with a slash. */
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface DiagramNode {
  id: string;
  label: string;
  note?: string;
  /** Position on the grid, counted from 0. */
  col: number;
  row: number;
}

export interface DiagramEdge {
  from: string;
  to: string;
  label: string;
  /** Set when information flows in both directions. */
  both?: boolean;
}

export interface Diagram {
  caption: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

export interface HardProblem {
  title: string;
  problem: string;
  solution: string;
  /** A recreated screen that shows the solution working. */
  mock?: MockId;
}

export interface CaseStudy {
  problem: string[];
  built: { title: string; text: string }[];
  hard: HardProblem[];
  diagram?: Diagram;
  /** Recreated screens shown on their own, outside the hard problems. */
  mocks?: MockId[];
}

export interface Project {
  slug: string;
  name: string;
  group: ProjectGroup;
  status: ProjectStatus;
  /** What sort of thing it is, in a few words. */
  kind: string;
  year: string;
  summary: string;
  /** What the owner did. Team projects must say so. */
  role: string;
  stack: string[];
  /** Public address. Only for live projects. */
  url?: string;
  /** Source code. Only when the repository is public. */
  repo?: string;
  /** Without one, the card shows the project's name in large letters. */
  image?: ProjectImage;
  /** Web apps only: a recreated screen to try on the home page. */
  mock?: MockId;
  /** The solid colour of its card, as #rrggbb. */
  color: string;
  /** Anything a visitor should know, such as why there is no demo. */
  note?: string;
  caseStudy?: CaseStudy;
}

export interface Experience {
  role: string;
  place: string;
  /** A month like 2025-08, or just a year. Leave `to` out while it's still going on. */
  from: string;
  to?: string;
  /** What you did, one line each. */
  text: string[];
}

export interface Profile {
  name: string;
  role: string;
  headline: string;
  intro: string;
  about: string[];
  /** Jobs and studies, newest first. */
  experience: Experience[];
  /** One line above the skills: what you work with most. */
  mainly: string;
  skills: { group: string; items: string[] }[];
  /** Leave any of these empty and the site hides it. */
  email: string;
  linkedin: string;
  github: string;
  cv: string;
  /** Public address of this site, such as "https://example.com". Needed for link previews. */
  siteUrl: string;
}
