// My resume's content, read through resume.js, which explains each part. Plain JSON in a module, so
// it can be rewritten whole by a program: keep notes in resume.js, not here.
export default {
  "CONTACT": {
    "name": "Ankit Dimri",
    "headline": "Software Engineer",
    "phone": "+91 9760763472",
    "email": "dimri.ankitdimri@gmail.com",
    "location": "Dehradun, India",
    "links": [
      {
        "icon": "github",
        "text": "GitHub",
        "href": "https://github.com/AnkitDimri4"
      },
      {
        "icon": "linkedin",
        "text": "LinkedIn",
        "href": "https://www.linkedin.com/in/ankit-dimri-a6ab98263/"
      },
      {
        "icon": "leetcode",
        "text": "LeetCode",
        "href": "https://leetcode.com/u/user4612MW/"
      },
      {
        "icon": "web",
        "text": "Portfolio",
        "href": "https://portfolio-nine-orcin-33.vercel.app/"
      },
      {
        "icon": "brain",
        "text": "Brain map",
        "href": "https://portfolio-nine-orcin-33.vercel.app/brain-map/"
      }
    ]
  },
  "BOOKING": {
    "enabled": true,
    "minutes": 30
  },
  "SUMMARY": "Software Engineer who builds and runs production systems end to end: iOS and Android apps (React Native), responsive web (Next.js, React), APIs (Node.js, MongoDB), LLM apps (LangGraph, Groq, llama.cpp), CI/CD (Jenkins) and cloud (GCP, AWS, Cloudflare). Mentor to 25,000+ learners for over 3 years.",
  "EXPERIENCE": [
    {
      "org": "ZipNom Technologies Pvt. Ltd.",
      "short": "ZipNom",
      "location": "Remote",
      "skills": [
        "Python",
        "Web scraping",
        "Data pipelines",
        "Data engineering",
        "AWS (S3, EC2, IAM, CloudWatch, Lambda)",
        "Front-end development",
        "Back-end development",
        "Linear (project management)"
      ],
      "roles": [
        {
          "title": "Software Engineer",
          "type": "Full-time",
          "start": "Nov 2026",
          "end": "Nov 2026",
          "summary": "Data engineering and full-stack work, from collecting the data to deploying the product.",
          "highlights": [
            [
              "Data pipelines",
              [
                "Built and maintained Python scrapers that collect company data, and the pipelines that process it.",
                "Added checks on the data's quality, and improved how it is processed."
              ]
            ],
            [
              "Infrastructure",
              [
                "Managed the virtual machines and ran the product on AWS: S3, EC2, IAM, CloudWatch and Lambda."
              ]
            ],
            [
              "Full stack",
              [
                "Built the complete front end, back end and deployment."
              ]
            ],
            [
              "Planning",
              [
                "Planned and tracked the work in Linear, from tasks to releases."
              ]
            ]
          ],
          "points": [
            "Built Python scrapers and data pipelines, with checks on the data's quality.",
            "Ran VMs and AWS (S3, EC2, Lambda), built the full stack, and tracked work in Linear."
          ]
        }
      ]
    },
    {
      "org": "FileSure India Pvt. Ltd.",
      "short": "FileSure",
      "location": "Remote",
      "github": {
        "contributions": 1299
      },
      "skills": [
        "React Native (Expo, EAS)",
        "App Store & Google Play releases",
        "Xcode & Android Studio",
        "React & Next.js",
        "Figma",
        "Node.js / Express",
        "Python",
        "Web scraping",
        "Clerk auth",
        "MongoDB",
        "ClickHouse",
        "Typesense",
        "Google Cloud (GCP)",
        "AWS",
        "Cloudflare",
        "NetBird (zero-trust access)",
        "Docker & Kubernetes",
        "Jenkins CI/CD",
        "Sentry, PostHog & Mixpanel",
        "Git & GitHub",
        "Postman",
        "Cursor & Claude Code",
        "Incident response",
        "Technical writing"
      ],
      "links": [
        {
          "label": "App Store",
          "short": "iOS app",
          "href": "https://apps.apple.com/in/app/filesure/id6759514259"
        },
        {
          "label": "Google Play",
          "short": "Android app",
          "href": "https://play.google.com/store/apps/details?id=in.filesure"
        },
        {
          "label": "filesure.in",
          "short": "Website",
          "href": "https://www.filesure.in"
        },
        {
          "label": "api.filesure.in",
          "short": "API",
          "href": "https://api.filesure.in"
        }
      ],
      "roles": [
        {
          "title": "Software Engineer",
          "type": "Full-time",
          "start": "Aug 2026",
          "end": "Oct 2026",
          "summary": "Ran FileSure's tech with the founder from July 2026: production, releases, the cloud and the mobile apps. Rebuilt company screening for all 3.8M companies in six days.",
          "highlights": [
            [
              "Company screening (3.8M companies)",
              [
                "Optimized query performance from 60-second timeouts to seconds: counting moved from 26 searches per request to one ClickHouse scan, rebuilt hourly.",
                "Sped up a lookup step 7× (0.7 s → 0.1 s); a test on 3,000 random companies checks that the filter counts match the results.",
                "Built 42 sectors and 146 sub-sectors across both NIC code editions, with precision checked on 20 companies each.",
                "Classified 274K companies by their real business, read from their MGT-7 annual returns.",
                "Added FY25 and FY26 turnover and profit filters, growing the public companies with a turnover figure from 8 to 27,873."
              ]
            ],
            [
              "Mobile app",
              [
                "Launched the iOS app on the App Store on 3 Aug 2026 after meeting Apple's review rules (Sign in with Apple, iPad screenshots), and shipped both apps up to 1.0.13.",
                "Kept every build's version right with a version-sync script across 7 files, and made over-the-air updates reliable: ~50 shipped Aug–Oct without store review."
              ]
            ],
            [
              "Website (filesure.in)",
              [
                "Worked on filesure.in's responsive Next.js website, with the cart, checkout and support chat shared with the iOS and Android apps."
              ]
            ],
            [
              "Company-data API",
              [
                "Added director appointment and cessation history and ready-to-show capital figures to api.filesure.in, and fixed its public docs portal."
              ]
            ],
            [
              "Releases & infrastructure",
              [
                "Ran 7 tagged production releases in one week through gated Jenkins CI/CD pipelines, and handled incidents.",
                "Managed GCP (VMs, Cloud Storage), AWS and Cloudflare, with zero-trust server access over NetBird and 21 runbooks.",
                "Collaborated Agile with the founder in Linear and Slack: bug tracking, debugging production issues with Sentry, and code review on GitHub pull requests."
              ]
            ]
          ],
          "points": [
            "Optimized screening performance for 3.8M companies on ClickHouse in 6 days: one scan instead of 26 searches took filters from 60 s timeouts to seconds.",
            "Built 42 sectors and 146 sub-sectors, classified 274K companies from MGT-7 returns, and grew turnover data from 8 to 27,873 public companies.",
            "Shipped the iOS app (3 Aug 2026) and both apps to 1.0.13, with ~50 OTA updates.",
            "Worked on filesure.in's Next.js website: cart, checkout and support chat.",
            "Ran the tech with the founder: 7 releases in a week via gated Jenkins CI/CD, incidents, 21 runbooks; GCP, AWS, Cloudflare and NetBird zero-trust access.",
            "Collaborated Agile in Linear and Slack: bug tracking, debugging, code review."
          ]
        },
        {
          "title": "Tech Support & Operations Intern",
          "type": "Internship",
          "start": "Apr 2026",
          "end": "Jul 2026",
          "summary": "Built FileSure's iOS and Android apps from scratch and led the backend's move from AWS to GCP. Promoted to full-time Software Engineer after 3 months of a planned 6-month internship.",
          "highlights": [
            [
              "Mobile app (built from scratch)",
              [
                "Built the iOS and Android apps in React Native (Expo), writing 92 of the app's first 100 commits: email, Google and Apple sign-in, payments, push notifications, an admin panel, cart sync with the website, and Sentry and PostHog monitoring.",
                "Launched the Android app on Google Play on 13 July 2026, then shipped 35+ over-the-air updates that month, including support chat shared with the website and a cart that survives app restarts."
              ]
            ],
            [
              "Cloud migration (AWS → GCP)",
              [
                "Led the backend's move to GCP (GKE, Artifact Registry) behind a gated Jenkins pipeline, with a low DNS TTL, an early certificate and an instant rollback plan.",
                "Moved every backend secret to GCP Secret Manager, with a check that stops startup if one is missing.",
                "Set up production search on GCP: 3.67M companies and 8.7M directors indexed with 0 failures.",
                "Set up the first MongoDB server on GCP and validated a full database restore with 0 failed documents.",
                "Built staging and CI on GCP (Jenkins, Docker, nginx), with a separate staging URL for every build version."
              ]
            ],
            [
              "APIs, support & docs",
              [
                "Built the name → CIN/DIN lookup API, which returns each match with the fields to pick the right one, with OpenAPI docs, a developer guide and sandbox tests.",
                "Debugged support tickets end to end with users, tracing what they saw to backend root causes, and wrote 15 docs and runbooks."
              ]
            ]
          ],
          "points": [
            "Built FileSure's iOS and Android apps from scratch in React Native (Expo), writing 92 of the first 100 commits: sign-in, payments, push; on Google Play from 13 Jul 2026.",
            "Led the backend's move from AWS to GCP (Kubernetes) behind a gated Jenkins pipeline, and indexed 3.67M companies and 8.7M directors with 0 failures.",
            "Built the name → CIN/DIN lookup API, with OpenAPI docs and sandbox tests.",
            "Promoted to full-time Software Engineer after 3 months of a 6-month internship."
          ]
        }
      ]
    },
    {
      "org": "Tutedude",
      "location": "Remote",
      "skills": [
        "React, Next.js & Redux",
        "React Native",
        "JavaScript & TypeScript",
        "HTML5 & CSS / SCSS",
        "Tailwind CSS & Bootstrap",
        "Material UI",
        "Responsive UI",
        "Figma",
        "SEO",
        "Node.js & Express",
        "REST APIs",
        "FastAPI, Django & Flask",
        "Clerk auth",
        "Web scraping",
        "MongoDB",
        "PostgreSQL & MySQL",
        "ClickHouse & Redis",
        "Python",
        "NumPy & Pandas",
        "scikit-learn",
        "TensorFlow & Keras",
        "Matplotlib & Seaborn",
        "Jupyter",
        "LangGraph",
        "C++",
        "Git & GitHub",
        "Postman",
        "VS Code & PyCharm",
        "Cursor & Claude Code",
        "Vitest & Puppeteer",
        "Linear & Slack",
        "Render & Vercel"
      ],
      "roles": [
        {
          "title": "Technical Mentor – Full Stack, React Native, DSA & AI/ML",
          "type": "Part-time",
          "start": "Apr 2026",
          "end": "Dec 2026",
          "summary": "Continued mentoring learners in full stack, React Native, DSA and AI/ML, part-time and remote.",
          "highlights": [
            [
              "Mentoring",
              [
                "Answered learners' questions, and reviewed their assignments and projects with clear, constructive feedback."
              ]
            ],
            [
              "Recognition",
              [
                "Left with an experience certificate and a letter of recommendation from Tutedude's co-founders."
              ]
            ]
          ],
          "points": []
        },
        {
          "title": "Technical Mentor – Full Stack, React Native, DSA & AI/ML",
          "type": "Full-time",
          "start": "Feb 2023",
          "end": "Mar 2026",
          "summary": "Mentored learners remotely in full stack, React Native, DSA and AI/ML, from their first concepts to finished projects.",
          "highlights": [
            [
              "Mentoring",
              [
                "Mentored 25,000+ learners in MERN full stack, React Native, DSA (C++/Python) and ML.",
                "Answered learners' questions, and reviewed their assignments and projects with clear, constructive feedback.",
                "Helped learners get ready for coding interviews with data structures and algorithms."
              ]
            ],
            [
              "Projects",
              [
                "Led ML projects end to end: employee retention, delivery time and pollution analysis."
              ]
            ]
          ],
          "points": [
            "Mentored 25,000+ learners in MERN, DSA, ML, React Native; led 3 ML projects.",
            "Reviewed assignments and projects, and prepared learners for coding interviews."
          ]
        }
      ]
    }
  ],
  "PROJECTS": [
    {
      "title": "AI-first HCP CRM — LangGraph + FastAPI",
      "links": [
        {
          "label": "GitHub",
          "href": "https://github.com/AnkitDimri4/ai-first-hcp-interaction-crm"
        },
        {
          "label": "Live",
          "href": "https://ai-first-hcp-interaction-crm.vercel.app/"
        }
      ],
      "summary": "Field reps log doctor visits in plain English, and an AI agent fills in the CRM.",
      "points": [
        "LangGraph agent with 5 tools (log, edit, follow-up, materials, history) on Groq.",
        "Pulls 8 fields into PostgreSQL via SQLAlchemy; edits change only the fields named."
      ],
      "tech": "FastAPI, LangGraph, Groq LLM, PostgreSQL, SQLAlchemy, React, Redux Toolkit"
    },
    {
      "title": "crm-agent-env — RL environment and verifier",
      "links": [
        {
          "label": "GitHub",
          "href": "https://github.com/AnkitDimri4/crm-agent-env"
        },
        {
          "label": "Demo",
          "icon": "video",
          "href": "https://github.com/AnkitDimri4/crm-agent-env#readme"
        }
      ],
      "summary": "Built from the AI-first HCP CRM; the reward checks the whole database.",
      "points": [
        "Verifier in 5 versions; the fifth stops all 12 scripted cheats.",
        "Reinforcement learning (GRPO) in PyTorch: 34 → 93 of 100 unseen logging tasks."
      ],
      "tech": "Python, PyTorch, Gymnasium, SQLite, Docker, GitHub Actions"
    },
    {
      "title": "AI English coach — llama.cpp + Groq",
      "links": [
        {
          "label": "Demo",
          "icon": "video",
          "href": "https://drive.google.com/file/d/10MZJRrcRF5zHe988B0g7wJ0bffHyZ8-N/view"
        }
      ],
      "summary": "Corrects written and spoken English: Qwen3-4B on a laptop, or gpt-oss-120b online.",
      "points": [
        "61-sentence benchmark: Qwen3-4B 0.98 F0.5 at 4.2 s, gpt-oss-120b 0.94 at 0.9 s."
      ]
    },
    {
      "title": "QuickCart — MERN online shop",
      "links": [
        {
          "label": "GitHub",
          "href": "https://github.com/AnkitDimri4/quickcart-mern"
        },
        {
          "label": "Live",
          "href": "https://quickcart-mern.vercel.app/"
        },
        {
          "label": "Admin demo",
          "icon": "external",
          "href": "https://quickcart-mern.vercel.app/look-around"
        }
      ],
      "summary": "Online shop with sign-in, search, cart, orders and test-mode Stripe payments.",
      "points": [
        "Admin side, open without an account: products, stock, orders, reviews and roles."
      ],
      "tech": "MongoDB, Express, React, Node.js, Redux, Material UI, Stripe, Cloudinary"
    },
    {
      "title": "Developer portfolio",
      "links": [
        {
          "label": "GitHub",
          "href": "https://github.com/AnkitDimri4/Portfolio"
        },
        {
          "label": "Live",
          "href": "https://portfolio-nine-orcin-33.vercel.app/"
        }
      ],
      "summary": "Responsive, SEO-optimized React site and Node.js API; hosts the AI English coach.",
      "points": [
        "Built a [resume builder](https://portfolio-nine-orcin-33.vercel.app/resume-builder/): 5 templates, ATS check, PDF by email and Google sign-in.",
        "Built a Google Meet scheduler; Lighthouse 100 on desktop; 1,200+ tests in CI."
      ],
      "tech": "React, Vite, Node.js, Express, PostgreSQL (Neon), Google APIs, Vitest, Puppeteer, GitHub Actions"
    }
  ],
  "GITHUB": {
    "text": "GitHub: 3,200+ contributions in the last year (1,299 at FileSure, private) and 1,050+ commits across my own projects."
  },
  "PROBLEM_SOLVING": {
    "text": "690+ LeetCode problems solved (380+ medium, 125+ hard) and 590+ commits of [daily-challenge solutions](https://github.com/AnkitDimri4/LeetCode2024-25DCC)."
  },
  "EDUCATION": [
    {
      "degree": "Bachelor of Arts (B.A.)",
      "school": "Shri Dev Suman (PG) College"
    }
  ],
  "SKILLS": [
    [
      "Mobile",
      "React Native (Expo, EAS), Flutter (Dart), iOS, Android, App Store & Google Play releases, Firebase"
    ],
    [
      "Frontend",
      "React, Next.js, Redux, HTML, CSS, Tailwind, responsive design, SEO, Figma"
    ],
    [
      "Backend",
      "Node.js, Express, FastAPI, Django, Flask, REST APIs, JWT, web scraping"
    ],
    [
      "Databases",
      "MongoDB, PostgreSQL, MySQL, ClickHouse, Redis"
    ],
    [
      "Cloud & DevOps",
      "GCP, AWS, Cloudflare, NetBird, Docker, Kubernetes, Jenkins CI/CD, Sentry, Mixpanel, Vercel, Render"
    ],
    [
      "Programming",
      "Python, JavaScript, TypeScript, C++"
    ],
    [
      "AI & LLMs",
      "LLM orchestration (LangGraph), AI agents, Groq, llama.cpp, Whisper"
    ],
    [
      "Machine Learning",
      "PyTorch, NumPy, Pandas, scikit-learn, NLP"
    ],
    [
      "Tools",
      "Git, GitHub, Linear, Slack, Cursor, Claude Code"
    ]
  ],
  "LANGUAGES": "English, Hindi",
  "CERTIFICATIONS": [
    "Tutedude: MERN, Data Science, ML, React Native, DSA, Python, C++ · [view all](https://portfolio-nine-orcin-33.vercel.app/#certificates)",
    "freeCodeCamp: [Responsive Web Design](https://www.freecodecamp.org/certification/ankitdimri/responsive-web-design) (300 hrs)",
    "HackerRank: [Python (Basic)](https://www.hackerrank.com/certificates/298d6262809d)"
  ],
  "STYLE": {
    "icons": "ink",
    "links": "ink"
  }
};
