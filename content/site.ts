/**
 * ONE source of truth for the whole site.
 * The page, the JSON-LD structured data, sitemap, llms.txt and llms-full.txt all read from here.
 * Anything wrapped in [brackets] is a placeholder: fill it in before launch.
 * Placeholders are automatically left out of structured data and llms.txt.
 */

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.hamza-01.space").replace(/\/$/, ""); // NEXT_PUBLIC_SITE_URL overrides (e.g. a custom domain later)

export const isPlaceholder = (s?: string) => !s || /\[[^\]]*\]/.test(s);

export const person = {
  name: "Muhammad Hamza",
  shortName: "Hamza",
  jobTitle: "Full-Stack Software Engineer",
  employer: { name: "DevBlock Studio", url: "" }, // TODO: add DevBlock Studio's URL
  location: "[City, Country]", // TODO
  email: "hamza226188@gmail.com",
  /** Your Calendly event. Visitors confirm their booking on this page; CALENDLY_TOKEN only reads the free times. */
  calendly: "https://calendly.com/hamza226188/30min",
  degree: "BS Software Engineering",
  tagline: "From requirement to production. Tailored. Cost-efficient. Built not to break.",
  /** Hero: a short, heavy lead, then the goals swap in one at a time. */
  taglineLead: "From requirement to production.",
  taglineRotate: ["Tailored to your needs.", "Cost-efficient.", "Built not to break."],
  summary:
    "Muhammad Hamza is a full-stack software engineer at DevBlock Studio with a degree in software engineering. He takes products end to end: understanding the client’s requirement, designing the system, implementing, testing and deploying it, with the goal of systems that are tailored to the need, cost-efficient and don’t break. He works with modern tools and AI agents to ship faster, and keeps reading concepts so he can judge what they build and the trade-offs behind it.",
  availability: "[Open to new projects from Month Year]", // TODO
  links: {
    linkedin: "[https://www.linkedin.com/in/...]", // TODO
    github: "[https://github.com/...]", // TODO
    x: "", // optional
  },
};

/**
 * The focused statement of Why hire (home page, with the full cards on the About page);
 * the phrases in `highlights` pick up a phase colour.
 */
export const whyIntro = {
  lines: [
    "As a full-stack engineer, I take a product from the client’s first words to production.",
    "Understand the requirement. Design the system. Write the code. Test it. Deploy it.",
    "The goal: built for your needs, cost-efficient, and it doesn’t break.",
  ],
  highlights: [
    ["Understand the requirement.", "c-discover"],
    ["Design the system.", "c-design"],
    ["Write the code.", "c-build"],
    ["Test it.", "c-build"],
    ["Deploy it.", "c-ship"],
  ] as [string, string][],
};

/** The full-stack process, step by step (llms-full.txt and anywhere a list is needed). */
export const workflow = [
  "Understand the client’s requirement: the real need behind the brief.",
  "Design the system: the architecture, data and services that fit it.",
  "Implement the code.",
  "Test it, so it holds up once real users arrive.",
  "Deploy it to production.",
];

export const whyHire = [
  {
    k: "01",
    title: "Tailored to solve your business problem",
    body: "He starts from the problem your business needs solved, then shapes the system around how you actually work.",
  },
  {
    k: "02",
    title: "Cost-efficient by design",
    body: "The right architecture and services for where you are now, so you don’t pay for scale you don’t have yet.",
  },
  {
    k: "03",
    title: "Systems that don’t break",
    body: "Designed, tested and deployed to keep running once real users arrive, with problems caught before they reach them.",
  },
  {
    k: "04",
    title: "A lifelong learner, and the product gains from it",
    body: "He keeps learning, from the fundamentals to the newest tools. What he learns ends up in what he builds for you.",
  },
];

/**
 * About Hamza: his story, told in chapters (the /about/ page, plus a short teaser on home).
 * Only what Hamza has said about himself: don't add claims here without him.
 */
export const aboutTeaser = {
  title: "A curious student who got his hands dirty building systems.",
  body: "Always good about his commitments as a student, he wanted to know how systems work, then started building them. He kept reading concepts as AI took over manual coding, so he can judge what agents build.",
};

export const story = [
  {
    k: "01",
    tag: "Curious",
    title: "It started with a question.",
    body: [
      "Hamza was a student who was always curious about how systems work, and how things fit together in the bigger picture.",
    ],
  },
  {
    k: "02",
    tag: "Committed",
    title: "He took his commitments seriously.",
    body: [
      "He was always good about his academic commitments.",
      "That habit is what led him to become a better professional.",
    ],
  },
  {
    k: "03",
    tag: "Hands dirty",
    title: "Until he stepped in.",
    body: [
      "Being curious about systems was one thing. At some point he stepped in and got his hands dirty, building them himself.",
      "He started where everyone starts: the basics of programming.",
    ],
  },
  {
    k: "04",
    tag: "Second semester",
    title: "A final-year project, in his second semester.",
    body: [
      "While still in his second semester, he delivered a final-year project for his seniors.",
      "He kept moving forward, from the basics of programming to landing an internship.",
    ],
  },
  {
    k: "05",
    tag: "The shift",
    title: "Then the way code gets written changed.",
    body: [
      "He saw manual coding being replaced by AI.",
      "He didn’t want to lose his analytical skill along with it.",
    ],
  },
  {
    k: "06",
    tag: "Reading",
    title: "So he read more. And more.",
    body: [
      "He started reading concepts more and more, so that when he asks agents to do the work, he can judge what they implemented and the trade-offs behind it.",
    ],
  },
  {
    k: "07",
    tag: "Now",
    title: "Faster, and still the one who judges.",
    body: [
      "Today he works with modern tools and agents to pick up the pace of shipping.",
      "And he’s still learning. What he learns goes back into the product.",
    ],
  },
];

/** Tech stack. Items in [brackets] are guesses: confirm or remove. */
export const stack: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["TypeScript", "JavaScript", "Python", "Java"] },
  { group: "Frontend", items: ["React", "Next.js", "Tailwind CSS", "shadcn/ui", "TanStack Query", "Three.js"] },
  { group: "Mobile", items: ["React Native", "[Expo?]"] },
  { group: "Backend", items: ["Node.js", "Express", "Python", "[FastAPI / Django?]", "REST APIs", "Clerk"] },
  { group: "Data", items: ["PostgreSQL", "Supabase", "Neon"] },
  { group: "Cloud", items: ["AWS Lambda", "Cloudflare R2"] },
  { group: "AI", items: ["Agentic AI", "[LLM APIs?]", "AI coding tools"] },
  { group: "Ship", items: ["Git / GitHub", "Vercel", "Railway", "GitHub Actions", "npm"] },
];

export type Phase = "discover" | "design" | "build" | "ship";

export type Product = {
  slug: string;
  name: string;
  problem: string;
  summary: string;
  stack: string[];
  phases: Phase[];
  users: string;
  outcome: string;
  url?: string;
  year?: string;
  /** Shown instead of "Visit site" when there is no public link, e.g. "Private app". */
  linkNote?: string;
  /** What kind of project it was, e.g. "Final year project". */
  kind?: string;
  /** People who led or shared the work. Shown on the case study and in structured data. */
  credits?: { name: string; role: string; note: string }[];
  /** Featured products get a full case study (screens, approach, architecture) above the track. */
  featured?: {
    tagline: string;
    audience: string;
    pain: string; // what is wrong with the alternatives
    approach: { k: string; v: string }[];
    features: string[];
    architecture: { layer: string; tech: string; role: string }[];
    realtime: string; // the live channel drawn under the diagram
    images: { src: string; alt: string; label: string; w: number; h: number }[];
    note?: string; // a link back to something else on the page
    /** Shown instead of the first screenshot on the home page: the whole system, layer on layer (back to front). */
    system?: { label: string; host: string; src: string; alt: string }[];
    /** The app screen shown in the laptop mockup on the home page. */
    cover?: { src: string; alt: string };
    /** What the laptop opens on before the app screen: logo, tagline and a glimpse of the design. */
    intro?: { src: string; alt: string };
    /** Colour token for the glow under the home-page laptop (a CSS var name, e.g. "build"). */
    accent?: "signal" | "discover" | "design" | "build";
    /** Which device frames the home-page mockup. Defaults to a laptop. */
    device?: "laptop" | "phone";
  };
};

export const products: Product[] = [
  {
    slug: "easyflow",
    name: "EasyFlow",
    problem: "Tasks, docs, whiteboards and chat for a small team, in one app instead of four.",
    summary:
      "An all-in-one workspace for small teams: tasks, documents, whiteboards and team chat share one login, one permission system and one activity feed, organised as workspaces and projects.",
    stack: ["Next.js", "React", "TypeScript", "Express", "PostgreSQL (Supabase)", "Clerk", "Cloudflare R2", "Vercel"],
    phases: ["discover", "design", "build", "ship"],
    users: "Live · free to use",
    outcome: "[Outcome with a number, e.g. teams onboarded or time to first task]", // TODO
    url: "https://easyflow.space",
    kind: "Final year project",
    credits: [
      { name: "Muhammad Afaq Ali", role: "Project lead", note: "EasyFlow was planned, designed and delivered under his lead." },
    ],
    featured: {
      tagline: "One workspace for every project, doc and idea.",
      audience: "Small teams that would rather not learn, sync and pay for four separate tools.",
      pain: "A small team usually pieces its work together from four products: one for tasks, one for docs, one for whiteboards, one for chat. Each adds a login, a billing seat and a permission model to keep in sync, and nothing knows that a task, a doc and a conversation belong to the same piece of work. The tools that do cover everything bury it under tabs and buttons.",
      approach: [
        { k: "One app, one data model", v: "Tasks, docs, whiteboards and chat share one login, one permission system and one activity feed." },
        { k: "Chat that knows your work", v: "Share a task, doc or whiteboard into a conversation as a live card with an inline preview, not a dead link." },
        { k: "Access in layers", v: "Workspace roles, then public or private projects, then edit, view or no access on a single doc or whiteboard. Usually an enterprise-tier feature." },
        { k: "Nobody’s history disappears", v: "Remove someone from a private project and their tasks, docs and messages stay, badged “no longer in this project”." },
        { k: "A simple UI", v: "Three work areas (tasks, docs, whiteboards) with chat close at hand. Nothing else to learn." },
      ],
      features: [
        "Workspaces with email invites & roles",
        "Public & private projects",
        "Table & kanban task views",
        "Rich-text docs",
        "Whiteboards",
        "Channels & sub-channels",
        "Live notifications",
        "Sticky notes & recent activity",
        "Email OTP, Google & GitHub sign-in",
      ],
      architecture: [
        { layer: "Frontend", tech: "Next.js 16 + TanStack Query", role: "Tasks, docs, whiteboards and chat; Zustand for client state" },
        { layer: "Backend", tech: "Express 5 on Vercel", role: "Serverless REST API; Clerk auth and permission middleware on every route" },
        { layer: "Data", tech: "Supabase Postgres", role: "Sequelize migrations; files in Cloudflare R2; email through Brevo" },
      ],
      realtime: "Postgres triggers → Supabase Realtime → the browser, with no socket server",
      cover: { src: "/work/easyflow-app/project.webp", alt: "EasyFlow project overview for the Mobile App Launch demo project: task health, the latest tasks, docs and whiteboards, and recent chat updates" },
      intro: { src: "/work/covers/easyflow.webp", alt: "EasyFlow logo and tagline, One workspace for every project, doc and idea, above Tasks, Docs, Whiteboards and Chat, with the project overview rising from below" },
      accent: "build",
      system: [
        { label: "Tasks", host: "easyflow.space · tasks", src: "/work/easyflow-app/tasks.webp", alt: "EasyFlow kanban board for the Mobile App Launch demo project: Todo, In Progress and Done columns with priorities, due dates and assignees" },
        { label: "Docs", host: "easyflow.space · docs", src: "/work/easyflow-app/doc.webp", alt: "EasyFlow document editor with a product requirements doc: problem, goals, a v1.0 scope checklist and success metrics" },
        { label: "Chat", host: "easyflow.space · chat", src: "/work/easyflow-app/chat.webp", alt: "EasyFlow project chat where a task and a document are shared as live cards inside the conversation" },
      ],
      images: [
        { label: "Home", src: "/work/easyflow-app/home.webp", w: 1728, h: 1080, alt: "EasyFlow home for the Nimbus Labs demo workspace: quick-create cards for whiteboard, document, tasks and Brain, recent items, and the notifications panel open with task updates" },
        { label: "Project", src: "/work/easyflow-app/project.webp", w: 1728, h: 1080, alt: "EasyFlow project overview for Mobile App Launch: task health (8 tasks, 38% done, none overdue), the latest tasks, docs and whiteboards, and recent chat updates" },
        { label: "Tasks", src: "/work/easyflow-app/tasks.webp", w: 1728, h: 1080, alt: "EasyFlow kanban board with Todo, In Progress and Done columns, each task showing priority, due date and assignees" },
        { label: "Site", src: "/work/easyflow-app/landing.webp", w: 1728, h: 1080, alt: "EasyFlow landing page: One workspace for every project, doc, and idea, free to use, with a preview of the app" },
      ],
      note: "EasyFlow’s whiteboard is where my open-source easyflow-whiteboard package came from.",
    },
  },
  {
    slug: "almahdrah",
    name: "Al-Mahdrah",
    problem: "An online academy with no central system, and almost no budget for one.",
    summary:
      "A full-stack learning platform for Al-Mahdrah Islamic Academy: a public site that brings in students, a student portal for courses, attendance, weekly streaks and tasks, and an admin panel that runs the academy, all in one Next.js app. Missed a class? The recording is linked overnight and an email reminds the student to catch up. An AI pipeline turns uncaptioned YouTube lectures into reviewed study notes.",
    stack: ["Next.js", "TypeScript", "Supabase", "Vercel Cron", "Gemini + OpenAI", "Resend"],
    phases: ["discover", "design", "build", "ship"],
    users: "Live · 5–15 students every day",
    outcome: "Forms, chat threads and spreadsheets replaced by one system that 5–15 students open every day to watch lectures and mark attendance.",
    url: "https://www.almahdrah.com",
    year: "2026",
    featured: {
      tagline: "A whole academy, run from one place, on almost no budget.",
      audience: "Al-Mahdrah Islamic Academy: weekly live classes, public courses and mentored 1:1 programmes, taught online.",
      pain: "Classes ran every week, but nothing was central. Sign-ups came through forms, notices went out in chat groups, attendance lived in someone’s head, and the academy couldn’t justify paying for a full LMS.",
      approach: [
        { k: "Cost first", v: "Serverless all the way: no server sits idle and bills the academy. It runs only when a student or admin uses it." },
        { k: "Light, not lite", v: "Only what a small academy uses every day: courses, attendance, tasks, a calendar, an admin desk. No LMS feature walls." },
        { k: "Fits how they already work", v: "Students still join through the community and a form. Approved students get a portal account, so nothing about joining had to change." },
        { k: "Ship, then listen", v: "Live with real students, with feedback rounds still going. Each round ships as the next version." },
      ],
      features: ["Public site, demo booking & reviews", "Student & admin portals", "Attendance & weekly streaks", "Catch-up recordings", "AI lecture notes", "Scheduled email reminders", "Tasks, kanban & file uploads", "Per-date class cancelling", "Password reset by emailed code", "Light & dark mode"],
      architecture: [
        { layer: "App", tech: "Next.js + edge middleware", role: "Public, student and admin route groups in one deploy; 47 API handlers do every write" },
        { layer: "Jobs", tech: "Vercel Cron", role: "Course sync nightly, plan reminders every morning, a digest on Mondays" },
        { layer: "Data", tech: "Supabase Postgres", role: "RLS on with no public policies; service-role access only; 32 versioned migrations" },
      ],
      realtime: "Gemini + OpenAI for notes · Resend for email · YouTube RSS for lessons · Storage for uploads",
      cover: { src: "/work/almahdrah/s-home-dark.webp", alt: "Al-Mahdrah student portal in dark mode: a 12-week streak, this week's classes as a row of stops, and the lesson to continue" },
      intro: { src: "/work/covers/almahdrah.webp", alt: "Al-Mahdrah Islamic Academy: the gold calligraphy logo and the line Sacred sciences and the Arabic language, learned with clarity and adab, over a glimpse of the student portal" },
      accent: "design",
      system: [
        { label: "Public site", host: "almahdrah.com/courses", src: "/work/almahdrah/site-course.webp", alt: "Al-Mahdrah public site: the Tafsir of the Qur'an course page with a Book a free demo button" },
        { label: "Admin portal", host: "almahdrah.com/admin", src: "/work/almahdrah/a-students-light.webp", alt: "Al-Mahdrah admin portal: the students list with each student's weekly streak, catch-up progress and last missed class" },
        { label: "Student portal", host: "almahdrah.com/student", src: "/work/almahdrah/s-home-dark.webp", alt: "Al-Mahdrah student portal in dark mode: a 12-week streak marked at risk, this week's classes, and the lesson to continue" },
      ],
      images: [
        { label: "Home", src: "/work/almahdrah/home.webp", w: 1728, h: 1080, alt: "Al-Mahdrah home page: the headline Study deen rigorously, a Book your free class button and a 5.0 rating from 43 students and parents" },
        { label: "Journey", src: "/work/almahdrah/journey.webp", w: 1728, h: 1080, alt: "Al-Mahdrah course journey: a carousel of six live weekly courses, showing Tafsir of Surah Al-Baqarah, every Monday after Isha" },
        { label: "Schedule", src: "/work/almahdrah/schedule.webp", w: 1728, h: 1080, alt: "Al-Mahdrah weekly path: four evenings of live classes, Monday to Friday, drawn as stops on a path with the next class highlighted" },
        { label: "Programmes", src: "/work/almahdrah/programmes.webp", w: 1728, h: 1080, alt: "Al-Mahdrah mentored programmes: Noorani Qaida and Islamic Studies cards, guided courses with a teacher" },
      ],
    },
  },
  {
    slug: "guidedpathway",
    name: "GuidedPathway",
    problem: "A study circle run from WhatsApp groups, payment screenshots and spreadsheets.",
    summary:
      "A three-portal platform for a community study circle. Managers run attendance, contribution review, accounts, volunteers, sports events and automated email reminders. Volunteers check in to class and send their monthly contribution. Students follow an online Tafsir course with lectures, streaks and Q&A.",
    stack: ["Next.js", "TypeScript", "Supabase", "Resend", "Vercel Cron"],
    phases: ["discover", "design", "build", "ship"],
    users: "In production · Aug 2026 – now",
    linkNote: "Private app",
    outcome: "Roll calls, payment screenshots and a spreadsheet ledger replaced by one phone-first app with three portals and a daily reminder job.",
    year: "2026",
    featured: {
      tagline: "A study circle, run from one phone-first app.",
      audience: "A weekly halaqah (Islamic study circle): organisers, the volunteers who attend in person, and the learners on its online Tafsir course.",
      pain: "Attendance was a roll call someone typed up. Contributions arrived as payment screenshots in chat and were ticked off a list by hand. Nobody could see who had stopped coming or who was behind, and the new online course had no budget for a learning platform.",
      approach: [
        { k: "Phone first", v: "Volunteers check in from their seat. On small screens the side menu becomes a bottom tab bar and only the content scrolls." },
        { k: "One rule, one place", v: "Streaks, marking windows and reminder dates are pure functions shared by server and screen, so what the manager sees is what the system does." },
        { k: "Trust the server, not the client", v: "The role check lives in one middleware file; handlers get the caller’s identity from it, never from the request body." },
        { k: "Free tier, on purpose", v: "Email sends count against a daily budget with a safety margin, so the circle never pays for going over." },
      ],
      features: ["Manager, volunteer & student portals", "Topic-based self check-in", "Contribution review with receipts", "Accounts ledger", "Daily email reminders", "Online Tafsir course", "Sports events & live posters", "Insights & streaks"],
      architecture: [
        { layer: "Frontend", tech: "Next.js 16 + SWR", role: "Three portals and two public sign-up pages, in feature folders" },
        { layer: "Server", tech: "Edge middleware + services", role: "Role check at the edge; thin route handlers, zod-validated, calling services" },
        { layer: "Data", tech: "Supabase Postgres", role: "Repositories are the only layer that queries; receipts in Storage, 20 migrations" },
      ],
      realtime: "Vercel Cron, daily at 10 AM PKT · Resend for email · YouTube for lectures",
      cover: { src: "/work/guidedpathway/s-home.webp", alt: "GuidedPathway student home: the next Tafsir class, a 5-week streak, lectures to continue and important updates" },
      intro: { src: "/work/covers/guidedpathway.webp", alt: "GuidedPathway logo and tagline, Connecting people with Quran and Sunnah, beside the manager, student and volunteer apps on three phones" },
      accent: "discover",
      system: [
        { label: "Manager", host: "guidedpathway · manager", src: "/work/guidedpathway/m-home.webp", alt: "GuidedPathway manager dashboard: volunteers, Rs. 9,000 collected, 3 payments to review and 4 classes held this month, with quick actions" },
        { label: "Volunteer", host: "guidedpathway · volunteer", src: "/work/guidedpathway/v-today.webp", alt: "GuidedPathway volunteer Today screen: marked present at the Seerah halaqah, a Tafsir class to catch up on and this month's contribution pending" },
        { label: "Student", host: "guidedpathway · student", src: "/work/guidedpathway/s-home.webp", alt: "GuidedPathway student home: the next Tafsir class, a 5-week streak, lectures to continue and important updates" },
      ],
      images: [
        { label: "Manager", src: "/work/guidedpathway/m-home.webp", w: 1728, h: 1080, alt: "GuidedPathway manager dashboard" },
      ],
    },
  },
  {
    slug: "forty",
    name: "Forty",
    problem: "Vision boards inspire but never say what to do this morning; to-do apps keep you busy but never show where it leads.",
    summary:
      "A mobile app that links a person’s purpose and 10-year vision to one to three concrete steps a day, and shows progress as a landscape instead of a list. Private by default: everything is encrypted on the phone, and the optional backup is end-to-end encrypted.",
    stack: ["React Native", "Expo", "TypeScript", "Reanimated", "Supabase", "Express"],
    phases: ["discover", "design", "build"],
    users: "Built · not launched yet",
    outcome: "[Outcome with a number, once it launches]", // TODO after launch
    year: "2026",
    kind: "My own product · mobile app",
    linkNote: "Launching soon",
    featured: {
      tagline: "Ten years, forty quarters, one step today.",
      audience: "People with a long-term goal who keep losing it in the day-to-day, and give up after one missed day.",
      pain: "Vision boards inspire you but never say what to do this morning. To-do apps keep you busy but never show whether the busyness leads anywhere. And streak counters turn a single missed day into a visible failure, so people quit.",
      approach: [
        { k: "Every step names its layer", v: "Purpose → 10-year vision → this year → this quarter → today. A step always says which of them it moves." },
        { k: "Progress you can see", v: "Finish a step and a stone drops onto the path, the figure walks forward and a window in the 2035 building lights up." },
        { k: "Three steps, no more", v: "A hard cap of three a day. When today is full, a new step goes to tomorrow, so plans stay realistic." },
        { k: "Gentle by design", v: "No streaks and no red failure states. A missed day is a dashed gap, and the rule is “never miss twice”." },
        { k: "Private by default", v: "Everything is encrypted on the phone. The optional cloud backup is end-to-end encrypted, so the server can’t read it." },
      ],
      features: [
        "Purpose-to-step hierarchy",
        "Animated landscape",
        "3 steps a day, by design",
        "Comeback after a miss",
        "Weekly & quarterly reviews",
        "A day in 2035",
        "Permanent trail, CSV export",
        "Morning & evening reminders",
        "Reduce motion & Calm mode",
      ],
      architecture: [
        { layer: "Mobile app", tech: "Expo + React Native", role: "15 screens; Zustand store; pure TypeScript domain rules" },
        { layer: "On the phone", tech: "ChaCha20-Poly1305", role: "State encrypted at rest; 256-bit key in the Keychain / Keystore" },
        { layer: "Backend", tech: "Express + Supabase", role: "Stores one opaque encrypted blob per account, behind row-level security" },
      ],
      realtime: "Offline-first · optional end-to-end encrypted sync with a conflict-free merge",
      cover: { src: "/work/forty/main.webp", alt: "Forty Today screen: the landscape with the purpose star, the 2035 building, the year pass and the quarter hill, and today's stones below" },
      intro: { src: "/work/covers/forty.webp", alt: "Forty: the ring logo and the line Ten years, forty quarters, one step today, with Purpose first, 3 steps a day and No streaks, over a glimpse of the landscape" },
      accent: "discover",
      device: "phone",
      images: [
        { label: "Today", src: "/work/forty/main.webp", w: 780, h: 1688, alt: "Forty Today screen" },
      ],
    },
  },
];

/**
 * Why the packages exist: the origin story told above them.
 * Each step picks up a phase colour (discover → design → build → ship).
 */
export const ossStory = {
  title: "Two React packages I built and published on npm, free for anyone to use.",
  lede: "Both are open source under MIT. Here is why I made them, then what each one does.",
  steps: [
    { k: "The need", phase: "discover" as Phase, text: "While building EasyFlow, I needed a whiteboard with the board already done, where all I had to do was add my own nodes." },
    { k: "The gap", phase: "design" as Phase, text: "Everything I found was either a heavy app or a blank canvas engine. Nothing let me just plug my React components in." },
    { k: "The build", phase: "build" as Phase, text: "So I built a lightweight one, then did the same for the editor: Tiptap with the sidebar and save logic already wired." },
    { k: "Given away", phase: "ship" as Phase, text: "Both are open source under MIT, so the next developer with the same problem starts from done. My contribution back." },
  ],
};

/** Two npm packages Hamza published and maintains. Highlighted as his own contribution. */
export const libraries: {
  slug: string;
  name: string; // npm package name
  product: string; // display name
  tagline: string;
  why: string; // the origin story for this package, one or two sentences
  description: string;
  stack: string[];
  install: string;
  usage: string; // the smallest working snippet, shown in the code block
  npmUrl: string;
  repoUrl: string;
  downloads: string;
  docsUrl?: string;
  playgroundUrl?: string;
  version?: string;
  facts?: { k: string; v: string }[]; // quick specs shown on the card
  points?: string[]; // what makes it unique
  images?: { src: string; alt: string; label: string; w: number; h: number }[]; // screenshots in /public
}[] = [
  {
    slug: "easyflow-whiteboard",
    name: "easyflow-whiteboard",
    product: "EasyFlow Whiteboard",
    tagline: "An infinite canvas where your React components are the notes.",
    why: "EasyFlow needed a ready-made board where I could drop in my own nodes. I couldn’t find a light one, so I wrote it and opened it up.",
    description:
      "An embeddable React whiteboard on Fabric.js. Drop in one component and get drawing tools, connectors, a minimap, undo, light and dark themes and autosave. Register your own React components and they live on the board as draggable, connectable nodes.",
    stack: ["React", "TypeScript", "Fabric.js", "Zustand"],
    install: "npm install easyflow-whiteboard fabric zustand",
    usage: `<EasyflowWhiteboard
  nodes={{ task: TaskCard }}
  onSave={(board) => api.save(board)}
/>`,
    npmUrl: "https://www.npmjs.com/package/easyflow-whiteboard",
    repoUrl: "[https://github.com/...]", // TODO
    docsUrl: "https://easyflow-whiteboard-doc.vercel.app",
    playgroundUrl: "https://easyflow-whiteboard-doc.vercel.app/#playground",
    version: "v1.0",
    downloads: "[N downloads / week]", // TODO from npm
    facts: [
      { k: "Packed size", v: "~96 KB" },
      { k: "Runtime deps", v: "1" },
      { k: "React", v: "18 / 19" },
      { k: "Licence", v: "MIT" },
    ],
    points: [
      "Your own React components are real nodes: drag, select, connect and save them, with no Fabric knowledge needed.",
      "Connectors stay attached as shapes move, resize or rotate. Elbow, curved or straight.",
      "Save and restore is plain JSON: a debounced onSave hands it over, initialData brings it back. You own the storage.",
      "One runtime dependency, scoped styles, no CSS reset. Light, dark or follow-the-OS themes, plus a read-only mode.",
    ],
    images: [
      { label: "Dark", src: "/work/easyflow/board-dark.png", w: 2880, h: 1800, alt: "EasyFlow Whiteboard in dark theme: sticky notes, task cards, a link card and shapes joined by connectors, with toolbar, zoom and minimap" },
      { label: "Light", src: "/work/easyflow/board-light.png", w: 2880, h: 1800, alt: "EasyFlow Whiteboard in light theme showing the same launch board" },
      { label: "Custom nodes", src: "/work/easyflow/nodes-dark.png", w: 1360, h: 1000, alt: "Custom React nodes on the board: a sticky note, task cards with status and a link card" },
    ],
  },
  {
    slug: "easyflow-texteditor",
    name: "easyflow-texteditor",
    product: "EasyFlow Editor",
    tagline: "A complete document editor for React, in one component.",
    why: "Every project wanted the same Tiptap setup: a sidebar of pages, autosave, images, tables. I wired it once, properly, and published it so nobody has to wire it again.",
    description:
      "A Tiptap 3 editor with the hard parts already built: a sidebar of tabs and subtabs, debounced autosave with a Saving and Saved badge, image uploads that resize, tables, and light and dark themes. Drop in <Editor /> and ship.",
    stack: ["React", "TypeScript", "Tiptap 3"],
    install: "npm install easyflow-texteditor",
    usage: `<Editor
  initialTabs={tabs}
  onSave={(tabs) => api.save(tabs)}
/>`,
    npmUrl: "https://www.npmjs.com/package/easyflow-texteditor",
    repoUrl: "[https://github.com/...]", // TODO
    docsUrl: "https://easyflow-texteditor-documentation.vercel.app",
    playgroundUrl: "https://easyflow-texteditor-documentation.vercel.app/playground",
    version: "v1.0",
    downloads: "[N downloads / week]", // TODO from npm
    facts: [
      { k: "Built on", v: "Tiptap 3" },
      { k: "Save", v: "Debounced" },
      { k: "React", v: "18+" },
      { k: "Licence", v: "MIT" },
    ],
    points: [
      "Tabs and subtabs in a sidebar: add, rename and nest pages. Switching never loses unsaved text.",
      "Autosave built in: debounced, one request at a time, retries on failure. Or keep it all in localStorage with no backend.",
      "Drag-and-drop images with progress and cancel; corner handles resize and keep the ratio. Tables with merge and headers.",
      "Read-only mode, locked tab actions, scoped styles and full TypeScript types.",
    ],
    images: [
      { label: "Dark", src: "/work/easyflow-editor/editor-dark.webp", w: 1704, h: 986, alt: "EasyFlow Editor in dark theme: a sidebar of documents with nested subtabs, a formatting toolbar, a resizable image and a table" },
      { label: "Light", src: "/work/easyflow-editor/editor-light.webp", w: 1704, h: 986, alt: "EasyFlow Editor in light theme showing the same product spec document with a Saved badge" },
    ],
  },
];

/** Experience. Years for 2025–2026 inferred from order: confirm. */
export const experience = [
  { start: "2026-06", end: "", when: "Jun 2026 – now", role: "Full-Stack Engineer", org: "DevBlock Studio", note: "Owns products from the first client call to production." },
  { start: "2025-06", end: "2026-06", when: "Jun 2025 – Jun 2026", role: "Freelance Software Engineer", org: "Independent", note: "About a year of client work end to end." },
  { start: "2025-01", end: "2025-05", when: "Jan – May 2025", role: "Frontend Developer", org: "Freelance team", note: "Built client-facing interfaces." },
  { start: "2024-07", end: "2024-12", when: "Jul – Dec 2024", role: "Web Developer Intern", org: "DevBlock", note: "First sustained production work." },
  { start: "2024-06", end: "2024-07", when: "Jun – Jul 2024", role: "Intern", org: "Durrani Soft Technologies", note: "One-month internship, the start of the journey." },
];

export const certifications = [
  { name: "Python", issuer: "[Issuer]", year: "[Year]" },
  { name: "React", issuer: "[Issuer]", year: "[Year]" },
  { name: "Web Development (Backend)", issuer: "[Issuer]", year: "[Year]" },
  { name: "Agentic AI", issuer: "[Issuer]", year: "[Year]" },
];

export const writings: {
  slug: string;
  title: string;
  summary: string;
  date: string; // ISO yyyy-mm-dd
  published: boolean;
  body: string[]; // paragraphs
}[] = [
  {
    slug: "sitting-in-the-clients-chair",
    title: "[Sitting in the client’s chair]",
    summary: "[How imagining yourself as the client changes what you build]",
    date: "2026-12-01",
    published: false,
    body: ["[Write the post here, one paragraph per item.]"],
  },
  {
    slug: "needs-first-wants-in-v2",
    title: "[Needs first, wants in v2]",
    summary: "[Why shipping the needs fast beats shipping everything late]",
    date: "2026-12-15",
    published: false,
    body: ["[Write the post here.]"],
  },
  {
    slug: "when-not-to-use-ai",
    title: "[When not to use AI]",
    summary: "[The calls an AI-first engineer still makes by hand]",
    date: "2027-01-05",
    published: false,
    body: ["[Write the post here.]"],
  },
];

/** Visible Q&A block: mirrored into FAQPage JSON-LD and llms.txt for answer engines. */
export const faqs = [
  {
    q: "Who is Muhammad Hamza?",
    a: "Muhammad Hamza is a full-stack software engineer at DevBlock Studio with a BS in Software Engineering. He has worked on real client projects since the start of his degree.",
  },
  {
    q: "Why hire Muhammad Hamza?",
    a: "He builds systems tailored to what the client actually needs, keeps them cost-efficient, and builds them not to break. He keeps learning, and that learning goes back into the product.",
  },
  {
    q: "How does he work with clients?",
    a: "As a full-stack engineer he takes a product end to end: understanding the client’s requirement, designing the system, implementing the code, testing it and deploying it.",
  },
  {
    q: "How does he use AI?",
    a: "He uses modern tools and agents to ship faster, and keeps studying the underlying concepts so he can judge what agents implement and the trade-offs behind it.",
  },
  {
    q: "What does he work with?",
    a: "Full-stack web development across frontend and backend, with certifications in Python, React, backend web development and agentic AI. He works AI-first.",
  },
  {
    q: "What has he open-sourced?",
    a: "Two MIT-licensed React packages on npm: easyflow-whiteboard, an embeddable infinite canvas where your own React components become connectable nodes, and easyflow-texteditor, a Tiptap 3 document editor with a tabbed sidebar, autosave, image uploads and tables. He built them because he needed them for EasyFlow and couldn’t find lightweight ones.",
  },
  {
    q: "What is his experience?",
    a: "Internship at Durrani Soft Technologies (2024), web developer intern at DevBlock (2024), frontend developer with a freelance team (2025), about a year as a freelance engineer (2025–2026), and full-stack engineer at DevBlock Studio since June 2026.",
  },
];

export const sections = [
  { id: "top", n: "00", label: "Hamza" },
  { id: "why", n: "01", label: "Why hire" },
  { id: "stack", n: "02", label: "Stack" },
  { id: "work", n: "03", label: "Products" },
  { id: "oss", n: "04", label: "Open source" },
  { id: "experience", n: "05", label: "Experience" },
  { id: "writing", n: "06", label: "Writing" },
  { id: "contact", n: "07", label: "Contact" },
];

/**
 * Projects that have their own page at /work/{slug}/, in reading order.
 * The home page shows a short card for each; every project page links to the next one.
 */
export const projectPages = [
  { slug: "easyflow", name: "EasyFlow", kind: "Product", line: "Project management in fewer clicks, with less clutter." },
  { slug: "almahdrah", name: "Al-Mahdrah", kind: "Product", line: "A whole academy, run from one place, on almost no budget." },
  { slug: "guidedpathway", name: "GuidedPathway", kind: "Product", line: "A study circle, run from one phone-first app." },
  { slug: "forty", name: "Forty", kind: "Mobile app", line: "Ten years, forty quarters, one step today." },
  { slug: "easyflow-whiteboard", name: "EasyFlow Whiteboard", kind: "npm package", line: libraries[0].tagline },
  { slug: "easyflow-texteditor", name: "EasyFlow Editor", kind: "npm package", line: libraries[1].tagline },
].map((p) => ({ ...p, href: `/work/${p.slug}/` }));

export const projectHref = (slug: string) => projectPages.find((p) => p.slug === slug)?.href;
