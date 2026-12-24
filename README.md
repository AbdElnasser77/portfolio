# Portfolio

A static portfolio site built with Next.js, TypeScript and Tailwind CSS.

## Run it

```powershell
npm install
npm run dev
```

Then open http://localhost:3000.

## Change what it says

Almost everything visitors read is in two files:

- `src/content/profile.ts`: your name, introduction, skills, experience and contact details. Empty contact details are
  hidden.
- `src/content/projects.ts`: the projects. Each belongs to a group: web apps, websites, bootcamp or personal. Inside a
  group they keep the order of the file. The websites are a carousel that starts with the middle one, and visitors can
  shuffle it. The groups' titles are in `src/lib/content.ts`.

**When you find a job,** also change the last lines of every page, "Hiring? Get in touch.", in
`src/components/SiteFooter.tsx`.

**To offer your CV,** put the file in `public/` and set `cv: "/cv.pdf"`. Everything in it becomes public, such as a
phone number.

**To name the company you work for,** change `place` under `experience`, and take the name off
`private-terms.local.txt`.

**When a site launches,** or its link is ready, change its `status` from `"soon"` or `"pending"` to `"live"` and add
its `url`.

**To add a project,** copy an entry and edit it. Give it a `color` of its own: its card is one solid block
of it. Pictures go in `public/work/`. Without one, the card shows the project's name in large letters. Web apps are
shown larger, and `mock` puts a recreated screen from `src/components/mocks/` inside. For an internal
project, write a `caseStudy` and a `note` explaining why there's no demo. `npm test` tells you what's missing.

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
| `src/lib/smoke/` | The black smoke that follows the pointer. `controller.ts` decides when and where, `engine.ts` draws it |
| `tests/` | Tests for the content rules, the colours, the carousel, the smoke, the recreated screens and the site check |

## The opening

The home page starts with "Hello, I am …", which then opens into the page. `src/components/Opening.tsx` decides when it
plays, and the end of `src/app/globals.css` holds the animation. It plays when somebody arrives or reloads, and any key,
press or scroll skips it.
