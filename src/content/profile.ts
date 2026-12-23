import type { Profile } from "./types";

/**
 * Everything about you. Leave a contact detail empty and the site hides it.
 *
 * For a CV, put the file in public/ and write its address here, for example "/cv.pdf".
 */
export const profile: Profile = {
  name: "Ahmed AbdElnasser",
  role: "Software engineer",
  headline: "I build websites and full stack apps.",
  intro:
    "I’m Ahmed AbdElnasser, a software engineer. Some of my work is public, so you can visit it. Some runs inside a company, so I rebuilt small parts of it here for you to try.",

  about: [
    "I work on the whole product: the screens people use, the server behind them, the database, and getting it online.",
    "The projects above show how I handle the parts that only matter when something goes wrong: a server that stops halfway through sending, two people answering the same customer, or a page that has to read from right to left.",
  ],

  skills: [
    { group: "Front end", items: ["React", "Next.js", "Angular", "TypeScript", "JavaScript", "Tailwind CSS", "GSAP"] },
    { group: "Back end", items: ["Node.js", "JavaScript", "Express", "Socket.IO", "REST APIs", "webhooks"] },
    { group: "Data", items: ["PostgreSQL", "Prisma"] },
    { group: "Also", items: ["Arabic and right-to-left layouts", "WhatsApp Cloud API", "Docker", "Railway"] },
  ],

  email: "",
  linkedin: "",
  github: "https://github.com/AbdElnasser77",
  cv: "",

  // Your site's address once it's online, e.g. "https://example.com". Shared links then show a picture.
  siteUrl: "",
};
