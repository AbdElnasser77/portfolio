import type { Project } from "./types";

/**
 * The projects, in groups: web apps, websites, bootcamp and personal. Inside a group they keep the order of this
 * file. The websites are a carousel that starts with the middle one, and visitors can shuffle it.
 *
 * To add one, copy an entry and change it, then run `npm test`: it explains anything that's missing.
 * When a "soon" or "pending" project goes online, change its status to "live" and add its url.
 */
export const projects: Project[] = [
  {
    // Listed under a general name until the real one may be used.
    slug: "franchise-website",
    name: "Franchise Website",
    group: "websites",
    status: "pending",
    kind: "Consulting company website",
    year: "2026",
    summary:
      "The website of a healthcare consulting firm in the Gulf, with a page for each of its six services and a contact form that runs on its own Express server.",
    role: "Sole developer: the website and the server",
    stack: ["React", "TypeScript", "Vite", "Node.js", "Express", "Docker"],
    color: "#21a354",
  },
  {
    slug: "dr-christeen-youssef",
    name: "Dr. Christeen Youssef",
    group: "websites",
    status: "soon",
    kind: "Doctor’s website",
    year: "2026",
    summary:
      "A dermatologist’s website with a blog and a before-and-after slider that works with a keyboard as well as a finger.",
    role: "Sole developer",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "GSAP", "Zod"],
    color: "#e3ac23",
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
    group: "websites",
    status: "soon",
    kind: "Wellness club website",
    year: "2026",
    summary:
      "A catalogue of 19 treatments, with live prices from a separate online store.",
    role: "Sole developer",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "GSAP", "WooCommerce API"],
    color: "#c4683a",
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
    group: "websites",
    status: "soon",
    kind: "Product catalogue",
    year: "2026",
    summary:
      "32 beauty products in four lines: skin care, makeup, injectables and devices. On phones, the lines are an endless deck of cards to swipe through.",
    role: "Sole developer",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "GSAP"],
    color: "#7f8c42",
    image: {
      src: "/work/ultra-skin-revive.webp",
      alt: "Home page of Ultra Skin Revive: Natural confidence, science-driven beauty care, over folds of green cream",
      width: 1120,
      height: 630,
    },
  },
  {
    slug: "white-mark-trading",
    name: "White Mark Trading",
    group: "websites",
    status: "pending",
    kind: "Company website",
    year: "2026",
    summary:
      "The website of an Abu Dhabi group that works in business consultancy, healthcare management and general trading, with a page for each service and a news section.",
    role: "Sole developer",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "GSAP"],
    color: "#00a19c",
  },
  {
    slug: "whatsapp-crm",
    name: "WhatsApp CRM",
    group: "apps",
    status: "internal",
    kind: "Full stack web app",
    year: "2026",
    summary:
      "A shared WhatsApp inbox for a healthcare company’s team. Staff answer customers together, send campaigns, build automated chats and see who has waited longest.",
    role: "Sole developer: the database, the server, the real-time updates and every screen",
    stack: ["Next.js", "React", "TypeScript", "JavaScript", "Node.js", "Express", "PostgreSQL", "Prisma", "Socket.IO", "WhatsApp Cloud API"],
    color: "#0f5f66",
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
    slug: "hr-system",
    name: "HR System",
    group: "apps",
    status: "building",
    kind: "Full stack web app",
    year: "2026",
    summary:
      "Attendance, leave, approvals, a shared calendar and reports for a company’s staff, their managers and HR. The screens are ready and run on sample data. The server behind them comes next.",
    role: "Sole developer: the screens, the server and the database",
    mock: "day",
    stack: ["Node.js", "Express", "PostgreSQL", "Prisma", "React", "Vite"],
    color: "#1f4fbf",
  },
  {
    slug: "exam-system",
    name: "Exam System",
    group: "bootcamp",
    status: "live",
    url: "https://exam-app-nu-five.vercel.app/",
    kind: "Online exams",
    year: "2026",
    summary:
      "The front end of a platform for taking exams online. You pick a diploma, choose an exam, answer it question by question and review your answers.",
    role: "Sole developer of the front end",
    stack: ["Angular", "TypeScript", "Tailwind CSS", "PrimeNG"],
    color: "#2563eb",
    image: {
      src: "/work/exam-system.webp",
      alt: "Exam App’s sign-up page: what the platform offers on the left, and a form to create an account on the right",
      width: 1280,
      height: 720,
    },
  },
  {
    slug: "rose-app",
    name: "Rose App",
    group: "bootcamp",
    status: "team",
    kind: "Online gift shop",
    year: "2026",
    summary:
      "The front end of a flower and gift shop: a customer storefront and an admin dashboard, in English and Arabic.",
    url: "https://rose-app-mu.vercel.app/",
    repo: "https://github.com/AbdElnasser77/Rose-App",
    role: "Team lead, in a team of four. I set up the project structure and built the dashboard’s overview and category pages, checkout addresses, account settings and sign-in.",
    stack: ["Angular", "TypeScript", "Nx", "Module Federation", "Tailwind CSS", "RxJS"],
    note: "Shown with made-up sales figures.",
    color: "#c5344f",
    image: {
      src: "/work/rose-app.webp",
      alt: "Rose App’s admin overview with made-up figures: totals, categories, order status and a revenue chart",
      width: 1280,
      height: 720,
    },
  },
  {
    slug: "ascend",
    name: "Ascend",
    group: "personal",
    status: "personal",
    kind: "Habit and goal tracker",
    year: "2026",
    summary:
      "A habit tracker where keeping your habits moves you through 100 levels. A missed day can be repaired, and a planner holds your calendar, notes and daily log.",
    role: "Sole developer: the rules, the API, the database and the web app",
    stack: ["TypeScript", "React", "Vite", "Node.js", "Express", "PostgreSQL"],
    note: "It works from sign-up to password reset, but it isn’t online yet.",
    color: "#6a43c4",
    image: {
      src: "/work/ascend.webp",
      alt: "Ascend’s home screen with made-up data: a greeting, a week of checked-off habits and a level 10 caterpillar",
      width: 1280,
      height: 720,
    },
  },
];
