import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { checkSite } from "../scripts/check-site.mjs";

const page = (body: string, head = '<title>T</title><meta name="description" content="D"/>') =>
  `<!DOCTYPE html><html><head>${head}</head><body><h1>Hi</h1>${body}</body></html>`;

let dir = "";
function site(files: Record<string, string>) {
  dir = mkdtempSync(path.join(tmpdir(), "site-"));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    writeFileSync(path.join(dir, name), text);
  }
  return dir;
}
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const options = { email: "me@site.example", privateTerms: ["Secret Clinic"] };
const run = (files: Record<string, string>) => checkSite(site(files), options);

describe("checkSite", () => {
  it("passes a good site", () => {
    const problems = run({
      "index.html": page(
        '<a href="/work/a/">A</a> <a href="/work/a/#part">Part</a> <a href="https://x.example">X</a> <a href="mailto:me@site.example">me@site.example</a> <a href="tel:+100">Call</a><script src="/_next/a.js"></script><img src="/a.webp" alt="A"/>',
      ),
      "work/a/index.html": page('<h2 id="part">Part</h2><a href="/">Home</a>'),
      "a.webp": "",
      "_next/a.js": 'const v="next@16.5.3",h=location.hostname==="localhost"',
    });
    expect(problems).toEqual([]);
  });

  it.each([
    ["a link to a missing page", '<a href="/work/gone/">x</a>', /\/work\/gone\//],
    ["a link to a missing section", '<a href="/#gone">x</a>', /#gone/],
    ["an empty link", '<a href="">x</a>', /empty link/i],
    ["a missing image", '<img src="/gone.webp" alt="x"/>', /\/gone\.webp/],
    ["a missing script", '<script src="/_next/gone.js"></script>', /gone\.js/],
    ["a web address without https://", '<a href="linkedin.com/in/me">x</a>', /linkedin\.com\/in\/me.*https/],
    ["a file without a leading slash", '<a href="cv.pdf">x</a>', /cv\.pdf.*slash/],
    ["an image without alt text", '<img src="/a.webp" alt=""/>', /alt/i],
    ["an image with no alt attribute", '<img src="/a.webp"/>', /alt/i],
    ["a second main heading", "<h1>Again</h1>", /h1/],
    ["a private term, in any letter case", "<p>made for SECRET clinic</p>", /private term/i],
    ["someone else's email address", "<p>staff@other.example</p>", /staff@other\.example/],
    ["a private hosting address", "<p>api.up.railway.app</p>", /railway/],
    ["a local address", '<meta content="http://localhost:3000/og.png"/>', /localhost/],
    ["an office network address", "<p>http://10.0.4.20/admin</p>", /10\.0\.4\.20/],
    ["a private address with a port", "<p>172.20.1.5:8080</p>", /172\.20\.1\.5/],
  ])("reports %s", (_name, body, expected) => {
    const problems = run({ "index.html": page(body), "a.webp": "" });
    expect(problems).toHaveLength(1);
    expect(problems[0]).toMatch(expected);
  });

  it("does not repeat the private term it found", () => {
    const [problem] = run({ "index.html": page("<p>Secret Clinic</p>") });
    expect(problem).not.toMatch(/secret clinic/i);
  });

  it("finds private terms in scripts too", () => {
    const problems = run({ "index.html": page(""), "_next/a.js": 'const a="Secret Clinic"' });
    expect(problems).toEqual([expect.stringMatching(/_next\/a\.js.*private term/i)]);
  });

  it.each([
    ["an email address", 'const a="staff@other.example"', /_next\/a\.js.*staff@other\.example/],
    ["a private address", 'fetch("http://192.168.1.9/x")', /_next\/a\.js.*192\.168\.1\.9/],
  ])("finds %s in scripts too", (_name, script, expected) => {
    expect(run({ "index.html": page(""), "_next/a.js": script })).toEqual([expect.stringMatching(expected)]);
  });

  it("finds private terms in file names", () => {
    const problems = run({ "index.html": page(""), "work/secret clinic.webp": "" });
    expect(problems).toEqual([expect.stringMatching(/file name.*private term/i)]);
    expect(problems[0]).not.toMatch(/secret clinic/i);
  });

  it("reports a page without a title or description", () => {
    const problems = run({ "index.html": page("", "") });
    expect(problems.join("\n")).toMatch(/title/);
    expect(problems.join("\n")).toMatch(/description/);
  });

  it("reports an empty folder instead of passing", () => {
    expect(run({ "readme.txt": "x" })).toEqual([expect.stringMatching(/no pages/i)]);
  });
});
