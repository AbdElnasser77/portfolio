import type { Project } from "./types";

/**
 * The projects. The home page groups them: first the ones with a recreated screen, then live, then
 * launching soon, then the rest. Inside a group they keep the order of this file.
 *
 * To add one, copy an entry and change it, then run `npm test`: it explains anything that's missing.
 * When a "soon" project goes online, change its status to "live" and add its url.
 */
export const projects: Project[] = [
  {
    slug: "whatsapp-crm",
    name: "WhatsApp CRM",
    status: "internal",
    kind: "Full stack web app",
    year: "2026",
    summary:
      "A shared WhatsApp inbox for a healthcare company’s team. Staff answer customers together, send campaigns, build automated chats and see who has waited longest.",
    role: "Sole developer: the database, the server, the real-time updates and every screen",
    stack: ["Next.js", "React", "TypeScript", "JavaScript", "Node.js", "Express", "PostgreSQL", "Prisma", "Socket.IO", "WhatsApp Cloud API"],
    mock: "inbox",
    note: "It runs inside the company and holds real customers’ conversations, so I can’t share access or screenshots. The screens on this page are small working copies with made-up people.",
    caseStudy: {
      problem: [
        "When several people answer customers from the same WhatsApp numbers, they need to see who owns each chat and who has waited longest. Two of them must not answer the same customer at once.",
        "The same numbers also send campaigns. Those have to respect opt-outs and quiet hours, and a server restart at the wrong moment must not message people twice.",
      ],
      built: [
        {
          title: "Shared inbox",
          text: "Seven views, from unassigned chats to follow-ups. Waiting times turn amber after 15 minutes and red after 30.",
        },
        {
          title: "Campaigns",
          text: "Scheduling, test sends, quiet hours, opt-outs and Excel exports. A resend can pick people by what happened to them last time.",
        },
        {
          title: "Chat flows",
          text: "A drag-and-drop builder for automated conversations, with a test chat that runs the flow before customers see it.",
        },
        {
          title: "Supervision",
          text: "Live totals, a team board and reports across every WhatsApp number.",
        },
        {
          title: "Appointment reminders",
          text: "Messages 48 and 24 hours before a visit, using dates from a separate appointment system. One that would land at night goes out earlier, before quiet hours start. When a customer taps Confirm, the appointment is confirmed there too.",
        },
        {
          title: "Five roles",
          text: "One table on the server decides what each role can see and do. Marketing can follow a campaign without reading customers’ chats.",
        },
      ],
      mocks: ["flow"],
      diagram: {
        caption:
          "Everything passes through one server, so a message is saved, shown to the team and answered in one place. Background jobs on the same server send the campaigns and reminders.",
        nodes: [
          { id: "appointments", label: "Appointments", note: "Outside system", col: 0, row: 0 },
          { id: "whatsapp", label: "WhatsApp", note: "Cloud API", col: 0, row: 1 },
          { id: "server", label: "Server", note: "Node.js, Express", col: 1, row: 1 },
          { id: "browser", label: "Team’s browsers", note: "Next.js", col: 2, row: 1 },
          { id: "database", label: "Database", note: "PostgreSQL, Prisma", col: 1, row: 2 },
        ],
        edges: [
          { from: "whatsapp", to: "server", label: "Messages, receipts", both: true },
          { from: "server", to: "browser", label: "Live updates", both: true },
          { from: "server", to: "database", label: "Every event is saved first" },
          { from: "appointments", to: "server", label: "Visits, confirmations", both: true },
        ],
      },
      hard: [
        {
          title: "Sending a campaign when the server can crash at any moment",
          problem:
            "If the server dies after WhatsApp accepts a message but before that is saved, simply trying again sends the customer a second copy.",
          solution:
            "Each person is claimed in the database before their message goes out. After a crash, people who were only claimed go back in the queue. Anyone whose message might have gone out is marked “not confirmed” and is never resent automatically. A time-limited lock stops two servers from sending the same campaign. I also wrote a check that kills the sender halfway, with a stand-in for WhatsApp’s API that records every send, and confirms nobody was messaged twice.",
          mock: "sender",
        },
        {
          title: "Two people answering the same customer",
          problem:
            "A chat used to be claimed only after a reply had gone out, so two people pressing Send together both got through.",
          solution:
            "The chat is now claimed in one database step before anything is sent. The second person is asked whether to reply anyway, and if the message fails, the chat is given back. New chats go to the least busy person online and move on if nobody answers in time.",
          mock: "inbox",
        },
        {
          title: "Events that arrive twice, or in the wrong order",
          problem:
            "WhatsApp can report the same event more than once, and it can report on a message before the message itself is saved.",
          solution:
            "Each delivery is stored before WhatsApp gets its OK, and unfinished ones are tried again every minute, up to five times in all. A unique message id stops duplicates. If a receipt arrives before its message is saved, the server waits a few seconds and looks again, twice. A receipt that arrives late can’t turn “read” back into “delivered”.",
        },
        {
          title: "Switching numbers without mixing up customers",
          problem:
            "One person can work on several WhatsApp numbers. A slow answer for the first number could arrive after switching to the second, and show the wrong customers.",
          solution:
            "Switching cancels the requests still under way. Each request also remembers which switch it belongs to, so an answer that arrives after a newer switch is thrown away, and the page is rebuilt for the new number.",
        },
      ],
    },
  },
  {
    slug: "my-wellness-my-future",
    name: "My Wellness My Future",
    status: "live",
    url: "https://mywellnessmyfuture.com",
    kind: "Bilingual website",
    year: "2026",
    summary:
      "A workplace wellness programme’s website in English and Arabic. It replaced an older WordPress site and kept its web addresses working.",
    role: "Sole developer: the front end, the Arabic version, the form server and the hosting setup",
    stack: ["Next.js", "React", "JavaScript", "GSAP", "Node.js", "Docker"],
    tint: "#cfd8cf",
    image: {
      src: "/work/my-wellness-my-future.webp",
      alt: "Home page of My Wellness My Future: a glowing tree over a lake beside the site’s name",
      width: 1440,
      height: 810,
    },
    caseStudy: {
      problem: [
        "The programme already had a WordPress site. The new one had to keep every old address working, add a full Arabic version, and stay light on phones even though the design relies on large pictures and motion.",
      ],
      built: [
        {
          title: "Two languages",
          text: "68 pages, half of them in Arabic with a right-to-left layout. The language link opens the same page in the other language.",
        },
        {
          title: "Forms",
          text: "The contact form moves to the first mistake and explains it. A small server checks every message again, filters spam and emails the team.",
        },
        {
          title: "Blog",
          text: "17 articles in each language, with a category filter and related posts.",
        },
        {
          title: "Motion",
          text: "Scroll-driven scenes that load separately from the page and respect a visitor’s reduced-motion setting.",
        },
      ],
      hard: [
        {
          title: "Arabic that works, not just translated text",
          problem:
            "Reading from right to left changes the layout, the links and the type. It also caused a quiet bug: the Arabic fonts shared their names with the English ones, so English pages fell back to the computer’s own fonts.",
          solution:
            "Both languages share one set of components, and spacing follows the reading direction. The Arabic font now has its own name and only covers Arabic letters, so English text never uses it.",
        },
        {
          title: "From 8.8 MB to 1.9 MB on phones",
          problem: "The home page opened with a 6.7 MB background video, far too heavy for a phone.",
          solution:
            "Only desktop screens are offered the video. Phones get a 71 KB picture and their own layout. Before that, converting the images had already cut them from 7.7 MB to 0.5 MB.",
        },
        {
          title: "A growing vine that made scrolling stutter",
          problem:
            "A drawn ivy vine used to grow as the visitor scrolled. Redrawing it on every step made the page lag, and setting it up took 0.84 seconds.",
          solution:
            "The vine is now drawn once, fully grown, and only fades in while scrolling. Setup dropped to 0.09 seconds because the stem is measured in short pieces instead of as one page-long line.",
        },
      ],
    },
  },
  {
    slug: "dr-christeen-youssef",
    name: "Dr. Christeen Youssef",
    status: "soon",
    kind: "Doctor’s website",
    year: "2026",
    summary:
      "A dermatologist’s website with a blog and a before-and-after slider that works with a keyboard as well as a finger.",
    role: "Sole developer",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "GSAP", "Zod"],
    tint: "#e6d9b8",
    image: {
      src: "/work/dr-christeen-youssef.webp",
      alt: "Blog page of Dr. Christeen Youssef’s website, titled Insight, research and results",
      width: 1120,
      height: 630,
    },
  },
  {
    slug: "vitality-elite-club",
    name: "Vitality Elite Club",
    status: "soon",
    kind: "Wellness club website",
    year: "2026",
    summary:
      "A catalogue of 19 treatments with live prices from a separate online store. If the store doesn’t answer, saved prices appear instead.",
    role: "Sole developer",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "GSAP", "WooCommerce API"],
    tint: "#cbbfb0",
    image: {
      src: "/work/vitality-elite-club.webp",
      alt: "Home page of Vitality Elite Club: the word Vitality over a woman resting in a sunlit room",
      width: 1120,
      height: 630,
    },
  },
  {
    slug: "ultra-skin-revive",
    name: "Ultra Skin Revive",
    status: "soon",
    kind: "Product catalogue",
    year: "2026",
    summary:
      "32 beauty products in four lines: skin care, makeup, injectables and devices. On phones, the lines are an endless deck of cards to swipe through.",
    role: "Sole developer",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "GSAP"],
    tint: "#c3ccb6",
    image: {
      src: "/work/ultra-skin-revive.webp",
      alt: "Home page of Ultra Skin Revive: Natural confidence, science-driven beauty care, over folds of green cream",
      width: 1120,
      height: 630,
    },
  },
  {
    slug: "ascend",
    name: "Ascend",
    status: "personal",
    kind: "Habit and goal tracker",
    year: "2026",
    summary:
      "A habit tracker where keeping your habits moves you through levels. The same rules run in the browser and on the server, so the server never has to trust the browser’s numbers.",
    role: "Sole developer: the rules, the API, the database and the web app",
    stack: ["TypeScript", "React", "Vite", "Express", "PostgreSQL"],
    note: "It works from sign-up to password reset, but it isn’t online yet.",
    tint: "#cdbfe6",
    image: {
      src: "/work/ascend.webp",
      alt: "Ascend’s home screen with made-up data: a greeting, a week of checked-off habits and a level 10 caterpillar",
      width: 1280,
      height: 720,
    },
    caseStudy: {
      problem: [
        "Most of what a habit tracker counts can be gamed. I wanted levels that need proof of a kept habit, forgive one missed day, and only fall when two are missed in a row.",
      ],
      built: [
        { title: "Levels and stages", text: "100 levels in ten stages. Moving to the next stage needs proof, such as a habit kept seven days in a row." },
        { title: "Second Chance", text: "A missed day can be repaired within two days, a limited number of times a month." },
        { title: "Planner", text: "A month calendar, notes that turn pasted lists into checklists, and a daily log." },
        { title: "Accounts", text: "Sign-up, password reset, starting over, and deleting the account for good." },
      ],
      diagram: {
        caption: "The browser and the server run the same rules on the same history, so they always agree on the result.",
        nodes: [
          { id: "browser", label: "Web app", note: "React, Vite", col: 0, row: 0 },
          { id: "server", label: "Server", note: "Express", col: 1, row: 0 },
          { id: "database", label: "Database", note: "PostgreSQL", col: 2, row: 0 },
          { id: "rules", label: "Shared rules", note: "TypeScript package", col: 0, row: 1 },
        ],
        edges: [
          { from: "browser", to: "server", label: "Check-ins, goals", both: true },
          { from: "server", to: "database", label: "The full history", both: true },
          { from: "rules", to: "browser", label: "Instant results" },
          { from: "rules", to: "server", label: "The final say" },
        ],
      },
      hard: [
        {
          title: "Points that are never stored",
          problem:
            "Levels should update instantly in the browser, but the server can’t trust numbers a browser sends. Saved totals would also be wrong every time the rules change.",
          solution:
            "Only what the person did is saved. One function replays that history day by day and works out the level, streaks and unlocks. The browser runs it for speed, and the server runs it again before allowing anything that has to be earned.",
        },
        {
          title: "Staying signed in safely",
          problem:
            "A stolen sign-in token could keep working for weeks, but being too strict would sign people out for having two tabs open.",
          solution:
            "Each long-lived token works once and is then replaced. Using an old one again ends every session that person has. Within the first 30 seconds it is only refused, so two open tabs are less likely to sign someone out.",
        },
        {
          title: "Whose day is it?",
          problem: "A habit belongs to the user’s day, not the server’s, and time zones can move a date by one.",
          solution:
            "Dates stay plain dates all the way through. The server accepts the browser’s “today” only if it really is today somewhere on Earth.",
        },
      ],
    },
  },
  {
    slug: "rose-app",
    name: "Rose App",
    status: "team",
    kind: "Online gift shop",
    year: "2026",
    summary:
      "The front end of a flower and gift shop: a customer storefront and an admin dashboard, in English and Arabic.",
    role: "One of a team of four. I set up the project structure and built the dashboard’s overview and category pages, checkout addresses, account settings and sign-in.",
    stack: ["Angular", "TypeScript", "Nx", "Module Federation", "Tailwind CSS", "RxJS"],
    note: "Shown with made-up sales figures.",
    tint: "#efd3d5",
    image: {
      src: "/work/rose-app.webp",
      alt: "Rose App’s admin overview with made-up figures: totals, categories, order status and a revenue chart",
      width: 1280,
      height: 720,
    },
  },
];
