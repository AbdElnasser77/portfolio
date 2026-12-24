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
    "I’m Ahmed AbdElnasser, a software engineer. I built almost everything here on my own, and I’m looking for a team to join. One project runs inside a company, so I rebuilt small parts of it for you to try.",

  about: [
    "I work on the whole product: the screens people use, the server behind them, the database, and getting it online.",
    "On most of these projects I was the only developer, so every part was mine to get right. Next I want to work with a team, as I did on Rose App, where I led a team of four.",
  ],

  experience: [
    {
      role: "Software engineer",
      // The company's name goes here once it may be shown. Also take it off private-terms.local.txt.
      place: "A healthcare company",
      from: "2025-08",
      text: [
        "Build and look after web apps and internal tools.",
        "Moved its WordPress websites to modern JavaScript, and helped move its online store from WordPress to Laravel.",
        "Automated work with n8n and Zapier, connecting other services, webhooks and the OpenAI API.",
      ],
    },
    {
      role: "Freelance web developer",
      place: "Shopify stores",
      from: "2024",
      text: [
        "Look after and improve live stores, including one for a YouTube brand with more than 7 million subscribers.",
        "Change their themes with Liquid, HTML, CSS and JavaScript.",
      ],
    },
    {
      role: "B.Sc. in Computer Science",
      place: "Modern Academy",
      from: "2021-09",
      to: "2025-07",
      text: [],
    },
  ],

  mainly: "Mainly Node.js and Express.",
  skills: [
    { group: "Back end", items: ["Node.js", "Express", "Socket.IO", "REST APIs", "webhooks", "JavaScript"] },
    { group: "Data", items: ["PostgreSQL", "Prisma"] },
    { group: "Front end", items: ["React", "Next.js", "Angular", "TypeScript", "JavaScript", "Tailwind CSS", "GSAP"] },
    { group: "Also", items: ["Arabic and right-to-left layouts", "WhatsApp Cloud API", "Shopify", "WordPress", "Docker", "Railway"] },
  ],

  email: "a7med3bnaser77@gmail.com",
  linkedin: "https://www.linkedin.com/in/abd-elnasser/",
  github: "https://github.com/AbdElnasser77",
  cv: "",

  // Your site's address once it's online, e.g. "https://example.com". Shared links then show a picture.
  siteUrl: "",
};
