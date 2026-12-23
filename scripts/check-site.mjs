// Checks the built site in out/ for broken links, missing descriptions and private details.
// Run it after `npm run build`:  npm run check
import { existsSync, readFileSync, readdirSync, realpathSync, statSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const TEXT_FILE = /\.(html|js|css|txt|json|svg|xml|webmanifest)$/;
const LOCAL = String.raw`(?:localhost|127(?:\.\d+){3}|10(?:\.\d+){3}|192\.168(?:\.\d+){2}|172\.(?:1[6-9]|2\d|3[01])(?:\.\d+){2})`;
// Framework code mentions "localhost" on its own, so local addresses only count inside an address or with a port.
const PRIVATE_HOST = new RegExp(String.raw`[\w.-]*\b(?:up\.railway\.app|neon\.tech)\b|(?<=//)${LOCAL}\b|\b${LOCAL}:\d+`, "i");
// Ends in letters, so package versions such as next@16.5.3 don't count.
const EMAIL = /[\w.+-]+@(?:[\w-]+\.)+[a-z]{2,}\b/gi;

const attribute = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
const decode = (text) => text.replaceAll("&amp;", "&").replaceAll("&#x27;", "'").replaceAll("&quot;", '"');

function filesIn(dir) {
  return readdirSync(dir, { recursive: true })
    .map((name) => String(name).replaceAll("\\", "/"))
    .filter((name) => statSync(path.join(dir, name)).isFile());
}

/**
 * @param {string} dir the folder with the built site
 * @param {{ email?: string, privateTerms?: string[] }} [options]
 * @returns {string[]} every problem found, in plain words
 */
export function checkSite(dir, { email = "", privateTerms = [] } = {}) {
  const files = filesIn(dir);
  const known = new Set(files);
  const pages = files.filter((f) => f.endsWith(".html"));
  if (pages.length === 0) return ["There are no pages here. Run npm run build first."];

  const problems = new Set();
  const read = (file) => readFileSync(path.join(dir, file), "utf8");
  const html = new Map(pages.map((p) => [p, read(p)]));

  /** The file behind an address on this site, or undefined. */
  const resolve = (address) => {
    const clean = decodeURI(address).replace(/^\//, "");
    const options = clean === "" || clean.endsWith("/") ? [`${clean}index.html`] : [clean, `${clean}/index.html`, `${clean}.html`];
    return options.find((o) => known.has(o));
  };

  for (const [page, source] of html) {
    const report = (message) => problems.add(`${page}: ${message}`);
    // Scripts repeat the page's content, so only their opening tags are read.
    const markup = source.replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/g, "$1");

    if (!/<title>[^<]+<\/title>/.test(markup)) report("has no title");
    if (!/<meta name="description" content="[^"]+"/.test(markup)) report("has no description");
    const headings = markup.match(/<h1[\s>]/g)?.length ?? 0;
    if (headings !== 1) report(`has ${headings} h1 headings instead of one`);

    for (const [tag, name] of markup.matchAll(/<(a|link|img|script|source|video)\b[^>]*>/g)) {
      if (name === "img" && !attribute(tag, "alt")?.trim()) report(`an image has no alt text: ${attribute(tag, "src")}`);
      const raw = attribute(tag, "href") ?? attribute(tag, "src");
      if (raw === undefined) continue;
      const address = decode(raw);
      if (address.trim() === "") report("has an empty link");
      if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(address)) continue; // another site, an email address or a phone number
      if (address.trim() !== "" && !/^[/#]/.test(address)) {
        report(`points at ${address}, which needs https:// or a leading slash`);
        continue;
      }

      const [beforeHash, hash] = address.split("#");
      const file = beforeHash === "" ? page : resolve(beforeHash.split("?")[0]);
      if (!file) report(`points at ${address}, which doesn't exist`);
      else if (hash && !html.get(file)?.includes(` id="${hash}"`)) report(`points at ${address}, but that section doesn't exist`);
    }
  }

  const terms = privateTerms.map((t) => t.toLowerCase());
  files.forEach((file, i) => {
    // The file isn't named here, because its name is the private part.
    if (terms.some((term) => file.toLowerCase().includes(term))) problems.add(`the file name of file ${i + 1} contains a private term`);
    if (!TEXT_FILE.test(file)) return;

    const text = decode(read(file));
    for (const found of text.match(EMAIL) ?? []) {
      if (found !== email) problems.add(`${file}: shows an email address that isn't yours: ${found}`);
    }
    const host = text.match(PRIVATE_HOST);
    if (host) problems.add(`${file}: mentions a private address: ${host[0]}`);
    terms.forEach((term, n) => {
      if (text.toLowerCase().includes(term)) problems.add(`${file}: contains private term number ${n + 1} from your list`);
    });
  });
  return [...problems];
}

function main() {
  const root = path.resolve(import.meta.dirname, "..");
  const out = path.join(root, "out");
  if (!existsSync(out)) {
    console.error("There is no out/ folder. Run npm run build first.");
    process.exit(1);
  }
  const profile = readFileSync(path.join(root, "src/content/profile.ts"), "utf8");
  const email = profile.match(/^\s*email: "([^"]*)"/m)?.[1] ?? "";

  const listFile = path.join(root, "private-terms.local.txt");
  const privateTerms = existsSync(listFile)
    ? readFileSync(listFile, "utf8").split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#"))
    : [];
  if (privateTerms.length === 0) {
    console.warn("Warning: private-terms.local.txt is missing or empty, so company names were NOT checked.");
  }

  const problems = checkSite(out, { email, privateTerms });
  if (problems.length > 0) {
    console.error(`${problems.length} problem(s):\n${problems.map((p) => `  ${p}`).join("\n")}`);
    process.exit(1);
  }
  console.log(`All good. Checked against ${privateTerms.length} private terms.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) main();
