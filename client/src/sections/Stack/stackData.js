// The Stack section's groups and tools, in the page from the start, a keyboard key each. Each tool's logo
// (stackIcons.js) and its line on the keyboard's screen (stackNotes.js) are there by its name, loaded only
// as the section approaches so ~60 brand icons stay out of the main bundle.
export const STACK = [
  {
    group: "Frontend",
    items: [
      "React", "Next.js", "TypeScript", "JavaScript", "Redux", "Tailwind CSS", "Material UI", "Bootstrap", "HTML5", "CSS / SCSS",
      "Responsive UI", "SEO", "Figma",
    ],
  },
  {
    group: "Mobile",
    items: [
      "React Native", "Expo & Expo Router", "Flutter", "Dart", "iOS apps", "Android apps", "App Store releases",
      "Google Play releases", "OTA updates (EAS)", "Xcode", "Android Studio", "Firebase", "RN Chart Kit & SVG",
    ],
  },
  {
    group: "Backend",
    items: ["Node.js", "Express", "FastAPI", "Django", "Flask", "REST APIs", "Clerk Auth", "Web scraping"],
  },
  {
    group: "Databases",
    items: ["MongoDB", "PostgreSQL · Neon", "ClickHouse", "MySQL", "Redis · Upstash"],
  },
  {
    group: "AI / ML & Data",
    items: ["Python", "scikit-learn", "TensorFlow · Keras", "NumPy", "Pandas", "Matplotlib · Seaborn", "Jupyter", "LangGraph"],
  },
  {
    group: "Languages & Tools",
    items: [
      "C++", "Git", "GitHub", "Postman", "VS Code", "Cursor", "Claude Code", "PyCharm",
      "Linear", "Slack", "Vitest", "Puppeteer",
    ],
  },
  {
    group: "Cloud, DevOps & Monitoring",
    items: [
      "Google Cloud (GCP)", "AWS", "Cloud Storage (GCS)", "Cloudflare", "Docker", "Kubernetes (K8s)", "Jenkins CI/CD",
      "NetBird", "Sentry", "Mixpanel", "Render", "Vercel",
    ],
  },
];

export const TOOLS = STACK.flatMap((g) => g.items);

// Where I used them: the jobs, the projects and the studies this page tells of, in its order. Pressing one
// lights the keys of its `tools`; pressing a key lights the ones that used it. Only what the page or the
// resume says of each: stackData.test.js reads their words and fails on a tool they don't name.
//   what:  the line on the screen
//   at:    its section
//   tab:   the tab that opens it there (Journey's rows); `project`: its card in Work, by its `repo`
export const PLACES = [
  {
    id: "filesure", name: "FileSure", at: "#work", what: "Its iOS and Android apps, website, API, and the cloud they run on.",
    tools: [
      "React", "Next.js", "Responsive UI", "Figma", "React Native", "Expo & Expo Router", "iOS apps", "Android apps",
      "App Store releases", "Google Play releases", "OTA updates (EAS)", "Xcode", "Android Studio", "Node.js", "Express",
      "REST APIs", "Clerk Auth", "Web scraping", "MongoDB", "ClickHouse", "Python", "Git", "GitHub", "Postman", "Cursor",
      "Claude Code", "Linear", "Slack", "Google Cloud (GCP)", "AWS", "Cloud Storage (GCS)", "Cloudflare", "Docker",
      "Kubernetes (K8s)", "Jenkins CI/CD", "NetBird", "Sentry", "Mixpanel",
    ],
  },
  {
    id: "zipnom", name: "ZipNom", at: "#journey", tab: "jtab-zipnom", what: "Data pipelines, AWS and the full stack, to deployment.",
    tools: ["Web scraping", "Python", "Linear", "AWS"],
  },
  {
    id: "tutedude", name: "Tutedude", at: "#journey", tab: "jtab-tutedude", what: "What I worked with there, mentoring 25,000+ learners.",
    tools: [
      "React", "Next.js", "TypeScript", "JavaScript", "Redux", "Tailwind CSS", "Material UI", "Bootstrap", "HTML5", "CSS / SCSS",
      "Responsive UI", "SEO", "Figma", "React Native", "Node.js", "Express", "FastAPI", "Django", "Flask", "REST APIs",
      "Clerk Auth", "Web scraping", "MongoDB", "PostgreSQL · Neon", "ClickHouse", "MySQL", "Redis · Upstash", "Python",
      "scikit-learn", "TensorFlow · Keras", "NumPy", "Pandas", "Matplotlib · Seaborn", "Jupyter", "LangGraph", "C++", "Git",
      "GitHub", "Postman", "VS Code", "Cursor", "Claude Code", "PyCharm", "Linear", "Slack", "Vitest", "Puppeteer", "Render",
      "Vercel",
    ],
  },
  {
    id: "portfolio", name: "This site", at: "#work", project: "Portfolio", what: "The page you're on, its API and its resume builder.",
    tools: [
      "React", "JavaScript", "CSS / SCSS", "Responsive UI", "SEO", "Node.js", "Express", "REST APIs", "PostgreSQL · Neon", "Git",
      "GitHub", "Vitest", "Puppeteer", "Render", "Vercel",
    ],
  },
  {
    id: "coach", name: "English Coach", at: "#work", project: "english-coach", what: "A private AI coach for written and spoken English.",
    tools: ["React", "Node.js"],
  },
  {
    id: "interview", name: "Interview Prep", at: "#work", project: "interview-prep", what: "Mock interviews out loud, with a voice agent. In progress.",
    tools: ["React", "Next.js", "PostgreSQL · Neon", "Python", "Render"],
  },
  {
    id: "localshop", name: "Local Shop", at: "#work", project: "local-shop", what: "Order from local shops and pay by UPI, on Flutter and Firebase.",
    tools: ["Flutter", "Dart", "Firebase", "SEO"],
  },
  {
    id: "crm", name: "HCP CRM", at: "#work", project: "ai-first-hcp-interaction-crm", what: "An AI agent that fills in the CRM from plain English.",
    tools: ["React", "Redux", "FastAPI", "PostgreSQL · Neon", "LangGraph"],
  },
  {
    id: "wallet", name: "RN-Wallet", at: "#work", project: "RN-WALLET", what: "An expense tracker that sorts itself by machine learning.",
    tools: [
      "React Native", "Expo & Expo Router", "RN Chart Kit & SVG", "Node.js", "Express", "FastAPI", "Clerk Auth", "PostgreSQL · Neon",
      "Redis · Upstash", "scikit-learn",
    ],
  },
  {
    id: "todo", name: "Todo", at: "#work", project: "TODO-RN", what: "A task app whose edits sync in real time.",
    tools: ["TypeScript", "React Native", "Expo & Expo Router"],
  },
  {
    id: "quickcart", name: "QuickCart", at: "#work", project: "quickcart-mern", what: "A full online shop, with cart, checkout and payments.",
    tools: ["React", "Redux", "Material UI", "Node.js", "Express", "MongoDB"],
  },
  {
    id: "studies", name: "ML studies", at: "#journey", tab: "jtab-machine-learning", what: "Machine learning and data science, self-taught by projects.",
    tools: ["Python", "scikit-learn", "TensorFlow · Keras", "NumPy", "Pandas"],
  },
];

/** The places that used a tool, by id. */
export const usedAt = (tool) => PLACES.filter((p) => p.tools.includes(tool)).map((p) => p.id);
