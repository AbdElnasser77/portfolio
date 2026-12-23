import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import type { CaseStudy, Profile, Project } from "@/content/types";
import { contactLinks, problemsWith, statusLabel } from "@/lib/content";

const caseStudy: CaseStudy = {
  problem: ["A problem."],
  built: [{ title: "A part", text: "What it does." }],
  hard: [{ title: "Hard", problem: "Why.", solution: "How." }],
};

const base: Project = {
  slug: "sample",
  name: "Sample",
  status: "personal",
  kind: "Web app",
  year: "2026",
  summary: "A sample.",
  role: "Everything",
  stack: ["React"],
};

const internal: Project = { ...base, status: "internal", note: "Runs inside a company.", caseStudy };

describe("the real content", () => {
  it("follows every rule", () => {
    expect(problemsWith(projects)).toEqual([]);
  });

  it("only points at images that exist", () => {
    const missing = projects
      .flatMap((p) => (p.image ? [p.image.src] : []))
      .filter((src) => !existsSync(path.join(import.meta.dirname, "../public", src)));
    expect(missing).toEqual([]);
  });

  it("has at least one live and one internal project", () => {
    const statuses = projects.map((p) => p.status);
    expect(statuses).toContain("live");
    expect(statuses).toContain("internal");
  });
});

describe("problemsWith", () => {
  it("accepts valid projects", () => {
    expect(problemsWith([base, { ...internal, slug: "inside" }])).toEqual([]);
  });

  it.each<[string, Project, RegExp]>([
    ["an internal project with a link", { ...internal, url: "https://a.example" }, /internal.*link/i],
    ["an internal project with source code", { ...internal, repo: "https://a.example" }, /internal.*source/i],
    ["an internal project without a case study", { ...internal, caseStudy: undefined }, /case study/i],
    ["an internal project that doesn't say why there is no demo", { ...internal, note: undefined }, /note/i],
    ["a live project without a link", { ...base, status: "live" }, /live.*https/i],
    ["a live project with an insecure link", { ...base, status: "live", url: "http://a.example" }, /live.*https/i],
    ["an unreleased project with a link", { ...base, status: "soon", url: "https://a.example" }, /launching soon.*link/i],
    ["a slug that breaks addresses", { ...base, slug: "My Project" }, /slug/i],
    ["an image without a description", { ...base, image: { src: "/a.webp", alt: " ", width: 1, height: 1 } }, /alt/i],
    ["a team project shown as solo work", { ...base, status: "team", role: "Built it" }, /team/i],
    [
      "a diagram arrow to nowhere",
      {
        ...internal,
        caseStudy: {
          ...caseStudy,
          diagram: {
            caption: "c",
            nodes: [{ id: "a", label: "A", col: 0, row: 0 }],
            edges: [{ from: "a", to: "ghost", label: "x" }],
          },
        },
      },
      /ghost/,
    ],
  ])("reports %s", (_name, project, expected) => {
    const problems = problemsWith([project]);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toMatch(expected);
    expect(problems[0]).toContain(project.name);
  });

  it("reports two projects sharing a slug", () => {
    expect(problemsWith([base, { ...base, name: "Other" }])).toEqual([
      expect.stringMatching(/Other.*slug.*sample/i),
    ]);
  });
});

describe("contactLinks", () => {
  const empty: Profile = { ...profile, email: "", linkedin: "", github: "", cv: "" };

  it("leaves out everything that isn't filled in", () => {
    expect(contactLinks(empty)).toEqual([]);
    expect(contactLinks({ ...empty, github: "https://github.com/x" })).toEqual([
      { label: "GitHub", href: "https://github.com/x" },
    ]);
  });

  it("treats blank spaces as not filled in", () => {
    expect(contactLinks({ ...empty, email: "  " })).toEqual([]);
  });

  it("puts email first and makes it open a new message", () => {
    const links = contactLinks({ ...empty, github: "https://github.com/x", email: "a@b.co" });
    expect(links[0]).toEqual({ label: "Email", href: "mailto:a@b.co" });
  });
});

describe("statusLabel", () => {
  it("uses the wording visitors see", () => {
    expect((["live", "soon", "internal", "personal", "team"] as const).map(statusLabel)).toEqual([
      "Live",
      "Launching soon",
      "Internal",
      "Personal",
      "Team project",
    ]);
  });
});
