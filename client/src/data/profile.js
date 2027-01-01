// All site content lives here — edit this file to update the portfolio.
import { SiGithub, SiLeetcode, SiLinkedin } from "../components/brandIcons";
import { FiAward, FiCompass, FiCpu, FiLayers, FiMail, FiUser } from "react-icons/fi";

import { EXPERIENCE, PROJECTS as RESUME_PROJECTS, duration, monthsAt, period, showType, tenure } from "./resume";
import COACH_DEMO from "../assets/video/english-coach-demo.mp4";
import COACH_COUNTS from "./coachHistory.json";

export const PROFILE = {
  name: "Ankit Dimri",
  role: "Software Engineer",
  location: "Dehradun, India",
  email: "dimri.ankitdimri@gmail.com",
  // Gmail's compose window, addressed to the email above: for those who'd rather write from Gmail
  gmail: "https://mail.google.com/mail/?view=cm&fs=1&to=dimri.ankitdimri%40gmail.com",
  whatsapp: "https://wa.me/919760763472",
  // Built by `npm run resume` into public/, so the address never changes (also served at /resume).
  resume: "/AnkitDimri_Resume.pdf",
  roles: ["iOS & Android apps", "Next.js web apps", "REST APIs", "cloud infrastructure", "CI/CD pipelines", "ML-powered products"],
  socials: [
    { label: "GitHub", href: "https://github.com/AnkitDimri4", handle: "@AnkitDimri4", icon: SiGithub },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/ankit-dimri-a6ab98263", handle: "in/ankit-dimri", icon: SiLinkedin },
    { label: "LeetCode", href: "https://leetcode.com/u/user4612MW/", handle: "user4612MW", icon: SiLeetcode },
  ],
};

// "Schedule a call": switched on with the contact details, in resume.js.
export { BOOKING } from "./resume";

// The resume builder (/resume-builder/): `enabled` shows its button in the hero and its footer link
// (the brain map links to it in its header). Visitors can build and preview a resume; getting the
// PDF by email is marked "coming soon" on the page until that step is live.
export const RESUME_BUILDER = { enabled: true, href: "/resume-builder/" };

export const NAV = [
  { id: "about", label: "About", icon: FiUser },
  { id: "work", label: "Work", icon: FiLayers },
  { id: "journey", label: "Journey", icon: FiCompass },
  { id: "stack", label: "Stack", icon: FiCpu },
  { id: "certificates", label: "Certificates", icon: FiAward },
  { id: "contact", label: "Contact", icon: FiMail },
];

const GH = "https://github.com/user-attachments/assets/";
const FILESURE = EXPERIENCE.find((job) => job.short === "FileSure");

// A still from each demo video, shown until it plays: the video loads only its length beforehand
// (preload="metadata"), so without one the box is black, and an iPhone draws no frame at all.
const POSTERS = import.meta.glob("../assets/img/projects/*.webp", { eager: true, import: "default" });

const poster = (file) => {
  const url = POSTERS[`../assets/img/projects/${file}.webp`];
  if (!url) throw new Error(`Missing video poster: assets/img/projects/${file}.webp`);
  return url;
};

// The days FileSure's apps went live, marked on its contribution graph: the resume's own dates (a test
// reads them there: ContributionGraph.test.jsx).
export const FILESURE_LAUNCHES = [
  { date: "2026-07-13", where: "on Google Play" },
  { date: "2026-08-03", where: "on the App Store" },
];

export const PROJECTS = [
  {
    // A job, not a personal repo: its links replace Source/Live, and my contribution graph
    // from there replaces the demo.
    work: "FileSure",
    launches: FILESURE_LAUNCHES,
    title: "FileSure",
    kind: "Work · iOS & Android · Web · Cloud",
    summary:
      "The company-data platform I worked on, first as an intern, then as a Software Engineer. I built its iOS and Android app from scratch in React Native (Expo), writing 92 of its first 100 commits, and shipped it to 1.0.13 with 80+ over-the-air updates. I also rebuilt screening for 3.8M companies so filters answer in seconds instead of timing out at 60 s, moved the backend from AWS to GCP, and ran 7 production releases in one week.",
    tech: ["React Native", "Expo", "Next.js", "Node.js", "Express", "MongoDB", "ClickHouse", "GCP", "AWS", "Cloudflare", "Jenkins"],
    links: FILESURE.links,
  },
  {
    // This site, in a full row after FileSure rather than with my own projects: its activity card
    // (Lighthouse on the live site, commits, merged pull requests, deployments, day by day and month by
    // month) replaces the demo.
    activity: true,
    repo: "Portfolio",
    title: "This Portfolio",
    short: "Portfolio",
    kind: "Full Stack · My site",
    summary:
      "The site you're on. Pre-rendered React with a hand-built design system, on a Node/Express API with Neon PostgreSQL. It has a one-page resume builder (five templates, an ATS check, the PDF by email, and Google sign-in with drafts on any device), cached live GitHub & LeetCode stats, and Google Meet calls booked straight into Google Calendar.",
    tech: ["React", "Vite", "Node.js", "Express", "PostgreSQL", "Google Calendar API", "Gmail API", "Puppeteer", "Resend", "Canvas"],
    // The resume builder, by its words above: the hero keeps one button, so it's tried from here. And the
    // site before and after its redesign (`redesign`: Work's Redesign.jsx, a slider and the numbers)
    links: [...(RESUME_BUILDER.enabled ? [{ label: "Resume builder", href: RESUME_BUILDER.href }] : []), { label: "Before & after", redesign: true }],
    github: "https://github.com/AnkitDimri4/Portfolio",
  },
  {
    // Its code is private and its page is for me alone, so no Source or Live. Its narrated demo is kept with
    // the site (assets/video: 5.5 MB, H.264, its index first so it starts at once), and plays in the card
    // like the others, over a still of the coach's page (taken against the mock API: made-up numbers).
    // "Demo video" under the words plays it there too. The resume's PDF still links the Drive copy.
    // `counts`: its commits and merged pull requests, counted from git by scripts/coach-history.js (GitHub
    // has no numbers of its own for it: it's in this repository, among the site's).
    repo: "english-coach",
    title: "AI English Coach",
    short: "English Coach",
    kind: "AI · LLMs · Speech",
    summary:
      "A private coach for my written and spoken English. Type corrects each sentence and says why, Talk checks every line of a spoken conversation, and My progress drills the mistakes I make most. It runs free on my Mac on open models (Qwen3-4B through llama.cpp, checked by LanguageTool), or online on gpt-oss-120b and Whisper through Groq. On a 61-sentence test, Qwen3-4B scores 0.98 F0.5 at 4.2\u00a0s a sentence, and gpt-oss-120b 0.94 at 0.9\u00a0s.",
    tech: ["Node.js", "llama.cpp", "Qwen3-4B", "Groq", "gpt-oss-120b", "Whisper", "LanguageTool", "React", "Metal", "CUDA"],
    videos: [{ src: COACH_DEMO, label: "Demo", poster: poster("english-coach") }],
    links: [{ label: "Demo video", play: true }],
    counts: COACH_COUNTS,
  },
  {
    // In progress, its code private: no Source or Live yet. Its picture is three screens of its design
    // (assets/img/projects/interview-prep.webp, marked "Design"), until the app runs live and a real
    // recording replaces it. `repo` is only its key here: there's no public repository to count.
    repo: "interview-prep",
    title: "Interview Prep",
    short: "Interview Prep",
    kind: "AI · Voice · In progress",
    summary:
      "Mock placement interviews, out loud. A voice interviewer reads the student's resume, asks and follows up, then a report scores five areas with the student's own words as evidence and gives three fixes. A Next.js app, a LiveKit voice agent (Deepgram hears, Claude writes the next line, ElevenLabs speaks) and a scoring job share one Postgres. The first slice is built and tested; its first live run is next.",
    tech: ["Next.js", "React", "LiveKit Agents", "Python", "Deepgram", "Claude", "ElevenLabs", "PostgreSQL", "Neon", "Render"],
    image: poster("interview-prep"),
    imageAlt: "Design of Interview Prep on a phone: setting up an interview, the interviewer asking about the student's project, and the report with a score of 66 and five rubric scores",
  },
  {
    // Its picture is three screens of its demo build (assets/img/projects/local-shop.webp, marked "Demo
    // build"): the app run as a web page on the seed file's made-up shops, until it's on Google Play and a
    // recording of the real thing replaces it. Only what's true now: no testers or A/B result yet.
    repo: "local-shop",
    title: "Local Shop",
    short: "Local Shop",
    kind: "Mobile · Flutter · Firebase",
    summary:
      "Order from the shops near you in Dehradun, pay by UPI, and collect. A Flutter phone app for shoppers, and a desktop app where a shop owner takes each order live, with a sound and keyboard keys. Firebase underneath: sign-in, Firestore with security rules (22 tests), and Cloud Functions for Razorpay checkout, refunds and push notifications. 100 Flutter tests in CI, and a public page per shop, pre-rendered for SEO.",
    tech: ["Flutter", "Dart", "Riverpod", "Firebase", "Firestore", "Cloud Functions", "Razorpay", "GitHub Actions"],
    image: poster("local-shop"),
    imageAlt: "Local Shop's demo build on three phones: the shops near you, Doon Bakery's catalogue with two items added, and the cart with a Pay ₹250 with UPI button",
    github: "https://github.com/AnkitDimri4/local-shop",
  },
  {
    // The resume's AI agent, in its own words there (resume-data.js). No demo video or screenshot of it
    // here yet: its picture is a diagram of how it works (assets/img/projects/hcp-crm.webp, drawn in the
    // site's look and marked "Diagram"), until a real one replaces it.
    repo: "ai-first-hcp-interaction-crm",
    title: "AI-first HCP CRM",
    short: "HCP CRM",
    kind: "AI agent · LangGraph",
    summary:
      "Field reps log doctor visits in plain English, and an AI agent fills in the CRM. A LangGraph agent on Groq calls five tools (log, edit, follow-up, materials, history) and pulls eight fields into PostgreSQL through SQLAlchemy; an edit changes only the fields it names. FastAPI behind a React and Redux Toolkit app. It's a demo: the doctors are made up, and its free server may need a minute to wake.",
    tech: ["LangGraph", "FastAPI", "Groq", "PostgreSQL", "SQLAlchemy", "React", "Redux Toolkit"],
    image: poster("hcp-crm"),
    imageAlt: "Diagram of the AI-first HCP CRM: a rep's one-line note goes to a LangGraph agent with five tools, which fills eight fields of the CRM record",
    // For the Live button, as QuickCart's below. When a demo's server stops answering, `demoDown: true` here
    // hides the button, and scripts/demos.test.js says where else its link is.
    site: "https://ai-first-hcp-interaction-crm.vercel.app/",
    github: "https://github.com/AnkitDimri4/ai-first-hcp-interaction-crm",
  },
  {
    repo: "RN-WALLET",
    title: "RN-Wallet",
    short: "RN-Wallet",
    kind: "Mobile · Full Stack · ML",
    summary:
      "A production-ready expense tracker. React Native + Expo on the front, a Node/Express API on Neon PostgreSQL behind Clerk auth and Upstash Redis rate limiting — plus a FastAPI microservice that auto-categorises every transaction with machine learning.",
    tech: ["React Native", "Expo", "Node.js", "Express", "PostgreSQL", "Redis", "Clerk", "FastAPI", "scikit-learn", "Chart Kit"],
    videos: [
      { src: `${GH}62a3e6ea-94c2-4926-b9bd-27649c6360b8`, label: "Dashboard", poster: poster("rn-wallet-dashboard") },
      { src: `${GH}a498f09c-a84a-4cfe-af4f-e101835fdd42`, label: "Transactions", poster: poster("rn-wallet-transactions") },
      { src: `${GH}5fa62d59-626b-4da3-b589-7df8360c5937`, label: "ML categories", poster: poster("rn-wallet-ml-categories") },
    ],
    github: "https://github.com/AnkitDimri4/RN-WALLET",
  },
  {
    repo: "TODO-RN",
    title: "Todo — Expo × Convex",
    short: "Todo",
    kind: "Mobile · Real-time",
    summary:
      "A real-time task app built with Expo Router and TypeScript on a Convex backend — edits sync instantly across devices, with themed UI and persistent local state.",
    tech: ["React Native", "Expo Router", "TypeScript", "Convex", "Async Storage"],
    videos: [{ src: `${GH}3065c555-f74a-4c38-8546-bacc5c37c95a`, label: "Demo", poster: poster("todo-demo") }],
    github: "https://github.com/AnkitDimri4/TODO-RN",
  },
  {
    // The picture is three real views of the shop
    // (assets/img/projects/quickcart.webp): the back office's are of a test shop, its orders made up.
    repo: "quickcart-mern",
    title: "QuickCart",
    short: "QuickCart",
    kind: "Full Stack · E-commerce",
    summary:
      "An online shop you walk along like a street: five windows built in Blender, and 81 sample products in 8 collections, some of which you can turn round. React and Redux in front, Express and MongoDB behind. The server works out every price itself before Stripe takes the card. Its back office opens without an account: pack an order, change a price or dress a window, among people who are made up. It's a demo: nothing is really sold.",
    tech: ["React", "Redux", "Node.js", "Express", "MongoDB", "Stripe", "Blender", "JWT", "Cloudinary", "Material UI"],
    image: poster("quickcart"),
    imageAlt: "QuickCart in three views: the shop window, with price tags on a suitcase, sunglasses and shoes; headphones to turn round, on a phone; and the back office, with the month's sales on a pin board",
    // For the Live button, so it's there at once and not only when the API has told GitHub's address
    site: "https://quickcart-mern.vercel.app/",
    // The back office with made-up orders and people, run in the visitor's own browser. No account.
    links: [{ label: "Back office", href: "https://quickcart-mern.vercel.app/look-around" }],
    github: "https://github.com/AnkitDimri4/quickcart-mern",
  },
];

// "More on GitHub": these repos, in this order, and only these: work that shows how I build, not notes,
// LeetCode practice or the profile's README (those are a click away, under All repositories). The newest
// pushes used to fill the rest, which put take-home assignments and the README there.
export const PINNED_REPOS = [
  "jollyrx-masked-rfq-catalog",
  "DataScience_Project",
  "binance-futures-testnet-bot",
  "xml-journal-article-converter",
  "zorvyn-finance-dashboard",
  "elementum-figma-to-react",
];

// A pinned repo's card in the resume's words, where its own name undersells it. The neural network
// (DataScience_Project) and JollyRx aren't on the resume, which keeps to one page: their words are here.
export const REPO_CARDS = {
  ...Object.fromEntries(
    RESUME_PROJECTS.flatMap((p) => {
      const name = p.links?.find((l) => l.label === "GitHub")?.href.split("/").pop();
      return name && PINNED_REPOS.includes(name) ? [[name, { title: p.title, description: p.summary }]] : [];
    })
  ),
  DataScience_Project: {
    title: "Neural network from scratch",
    description: "30–5–3 NumPy network trained with backpropagation: 95.67% accuracy on A–C.",
  },
  "jollyrx-masked-rfq-catalog": {
    title: "JollyRx: masked RFQ catalog",
    description:
      "A B2B pharma catalog on Zoho where buyers request quotes without learning which plant makes the product. Plant data stays in a private Creator vault; Deluge gives each plant a Node ID and syncs only four masked facts to the Commerce storefront.",
  },
};

// Work entries come from resume.js, so the timeline and the resume PDF never disagree.
// GitHub work the live count can't see: contributions on employers' accounts, in private repos.
export const WORK_CONTRIBUTIONS = EXPERIENCE.filter((job) => job.github).map((job) => ({
  org: job.short ?? job.org,
  count: job.github.contributions,
}));

/** Live public-repo commits plus the work contributions above; null while the live count is unknown. */
export const allContributions = (publicCommits) =>
  publicCommits == null ? null : WORK_CONTRIBUTIONS.reduce((sum, w) => sum + w.count, publicCommits);

/**
 * The months a job or a stretch of learning covers. One still going runs to the month the site was built in
 * (vite.config.js), not the month it's opened in: the page arrives drawn, and React keeps it only if the
 * browser draws the same. The next build moves it on.
 */
export const monthsOf = (job) => monthsAt(job, import.meta.env.VITE_BUILT);

// Years building and teaching: every month at an employer counted once, rounded down to a half year
// (44 months → 3.5), with each employer's share, oldest first, marked part-time where every role there
// was, so the number reads as what it is.
const MONTHS_WORKED = new Set(EXPERIENCE.flatMap(monthsOf)).size;
export const EXPERIENCE_YEARS = {
  years: Math.floor((MONTHS_WORKED / 12) * 2) / 2,
  employers: EXPERIENCE.map((job) => ({
    org: job.short ?? job.org,
    months: monthsOf(job).length,
    text: duration(monthsOf(job).length),
    partTime: job.roles.every((r) => r.type === "Part-time"),
  })).reverse(),
};

// The employment type, as the resume shows it (resume/parts.js sharedType): on the company's line when
// every role there shares it, otherwise after each role's own dates ("Apr 2026 – Dec 2026 · Part-time").
// Full-time isn't shown: it's the default (showType).
const typeOfAll = (job) => (job.roles.every((r) => showType(r) && r.type === job.roles[0].type) ? job.roles[0].type : null);

// A row's name in the page's ids ("jtab-filesure"): its employer's, and a second stint there gets a number
const slugs = EXPERIENCE.map((job) => (job.short ?? job.org).toLowerCase().replace(/[^a-z0-9]+/g, "-"));
const rowId = (i) => (slugs.indexOf(slugs[i]) === i ? slugs[i] : `${slugs[i]}-${slugs.slice(0, i + 1).filter((s) => s === slugs[i]).length}`);

const WORK = EXPERIENCE.map((job, i) => {
  const shared = typeOfAll(job);
  return {
    id: rowId(i),
    short: job.short ?? job.org,
    kind: job.roles[0].title.split(" – ")[0],
    period: tenure(job),
    spans: job.roles.map(({ start, end }) => ({ start, end })).reverse(),
    tag: "Work",
    title: job.roles[0].title,
    org: [job.org, job.location, ...(shared ? [shared] : [])].join(" · "),
    // A promotion, or a change of type, shows each role with its own points, newest first. One role
    // shows its summary and highlights where it has them (fuller than the resume's points), else its points.
    roles:
      job.roles.length > 1
        ? job.roles.map((r) => ({
            title: r.title,
            period: shared || !showType(r) ? period(r) : `${period(r)} · ${r.type}`,
            summary: r.summary,
            highlights: r.highlights,
            points: r.points,
          }))
        : [],
    links: job.links ?? [],
    skills: job.skills ?? [],
    summary: job.roles.length > 1 ? undefined : job.roles[0].summary,
    highlights: job.roles.length > 1 ? undefined : job.roles[0].highlights,
    points: job.roles.length > 1 ? [] : job.roles[0].points,
  };
});

// Each stretch of it: `id` and `short` (its name on the timeline), `kind` (the line under it), `period` in
// words, and `spans`, the same dates as the timeline draws them, oldest first: one a role.
export const JOURNEY = [
  ...WORK,
  // Self-learning before the jobs above: each ends in Jan 2026, newest start first.
  {
    id: "machine-learning",
    short: "Machine learning",
    kind: "Self-taught, by projects",
    period: "2023 – Jan 2026",
    spans: [{ start: "Jan 2023", end: "Jan 2026" }],
    tag: "Learning",
    title: "Applied Machine Learning & Data Science",
    org: "Project-based · GitHub-driven",
    points: [
      "Python, NumPy, Pandas, scikit-learn, TensorFlow & Keras — preprocessing, feature engineering, training, evaluation and visualisation.",
      "Shipped ML inside products, e.g. RN-Wallet's FastAPI service for NLP-based transaction categorisation.",
    ],
  },
  {
    id: "web-mobile",
    short: "Web & mobile",
    kind: "Self-taught, by building",
    period: "2021 – Jan 2026",
    spans: [{ start: "Jan 2021", end: "Jan 2026" }],
    tag: "Learning",
    title: "Full Stack Web & React Native Development",
    org: "Self-taught · Courses · Internships",
    points: [
      "Built and deployed web and mobile apps with React, React Native, Node.js, Express, MongoDB and PostgreSQL.",
      "Designed REST APIs, secure authentication flows and navigation, with a focus on maintainable, scalable code.",
    ],
  },
];

// Under the timeline: it has no dates to draw
export const DEGREE = { title: "Bachelor of Arts", where: "Dehradun, India" };

// The letter's own words, shown under the gallery.
export const RECOMMENDATION = {
  quote:
    "Ankit combines strong technical depth across a wide range of technologies with patience and a genuine commitment to his learners’ growth. Over nearly four years, he has been a reliable and valued member of our mentor team.",
  name: "Abhishek Gangwar",
  role: "Co-founder, Tutedude",
  slug: "tutedude-recommendation",
};

// Every certificate image, as { "../assets/img/certs/<file>.webp": url }
const CERT_IMAGES = import.meta.glob("../assets/img/certs/*.webp", { eager: true, import: "default" });

const certImage = (file) => {
  const url = CERT_IMAGES[`../assets/img/certs/${file}.webp`];
  if (!url) throw new Error(`Missing certificate image: assets/img/certs/${file}.webp`);
  return url;
};

// extra: { pdf } links the signed original; { letter: true } marks a letter, not a course certificate.
const cert = (slug, title, issuer, date, extra = {}) => ({
  slug,
  title,
  issuer,
  date,
  thumb: certImage(`${slug}-thumb`),
  full: certImage(slug),
  ...extra,
});

export const CERTIFICATES = [
  cert("tutedude-experience", "Experience · Technical Mentor", "Tutedude", "Dec 2026", {
    pdf: "/certificates/tutedude-experience-certificate.pdf",
  }),
  cert("tutedude-recommendation", "Letter of Recommendation", "Tutedude", "Dec 2026", {
    pdf: "/certificates/tutedude-letter-of-recommendation.pdf",
    letter: true,
  }),
  cert("mern", "MERN Stack Development", "Tutedude", "Mar 2025"),
  cert("data-science", "Data Science", "Tutedude", "Oct 2024"),
  cert("machine-learning", "Machine Learning", "Tutedude", "Aug 2024"),
  cert("react-native", "React Native", "Tutedude", "Aug 2024"),
  cert("dsa-cpp", "Data Structures & Algorithms", "Tutedude", "Aug 2024"),
  cert("hackerrank-python", "Python (Basic)", "HackerRank", "Aug 2024"),
  cert("freecodecamp", "Responsive Web Design · 300 hrs", "freeCodeCamp", "May 2024"),
  cert("python", "Python Programming", "Tutedude", "Feb 2023"),
  cert("cpp", "C++ Programming", "Tutedude", "Feb 2022"),
];
