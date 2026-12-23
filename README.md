# Portfolio

A static portfolio site built with Next.js, TypeScript and Tailwind CSS.

## Run it

```powershell
npm install
npm run dev
```

Then open http://localhost:3000.

## Change what it says

Everything visitors read is in two files:

- `src/content/profile.ts`: your name, introduction, skills and contact details. Empty contact details are hidden.
- `src/content/projects.ts`: the projects. The home page shows them in groups: those with a recreated screen, live,
  launching soon, then the rest. Inside a group they keep the order of the file.

**Add your contact details first.** Until you do, GitHub is the only way to reach you. For a CV, put the
file in `public/` and set `cv: "/cv.pdf"`.

**When a site launches,** change its `status` from `"soon"` to `"live"` and add its `url`.

**To add a project,** copy an entry and edit it. Pictures go in `public/work/`. For an internal project,
write a `caseStudy` and a `note` explaining why there's no demo. `npm test` tells you what's missing.

## Before you publish

```powershell
npm test
npm run build
npm run check
```

`npm run check` reads the built site and reports broken links, missing descriptions and private details.
List words that must never appear, such as a company's name, in `private-terms.local.txt`, one per line.
Git ignores that file. The check can't read pictures or PDFs, so look at those yourself.

## Put it online

`npm run build` writes the finished site to `out/`. Any static host can serve that folder. On Vercel, import
the repository and keep the default settings. Anywhere else, also set `siteUrl` in `profile.ts`, so shared
links show a picture.

## Where things are

| Folder | What's in it |
| --- | --- |
| `src/content/` | The words and project details |
| `src/app/` | The pages |
| `src/components/` | Shared parts of the pages |
| `src/components/mocks/` | The recreated screens. Each `*-state.ts` file holds the behaviour, apart from the drawing |
| `tests/` | Tests for the content rules, the recreated screens and the site check |
