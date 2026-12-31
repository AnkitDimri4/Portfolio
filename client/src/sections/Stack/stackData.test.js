// The keyboard says where I used each tool, and what I did with it. A visitor may hold me to any of it, so
// every one is checked here against what the site or the resume says: a place must name the tool in its own
// words, and a number on the screen must be one of theirs.
import { expect, test } from "vitest";
import { JOURNEY, PROFILE, PROJECTS, REPO_CARDS, WORK_CONTRIBUTIONS } from "../../data/profile";
import * as resume from "../../data/resume";
import { NOTES } from "./stackNotes";
import { PLACES, STACK, TOOLS, usedAt } from "./stackData";

const words = (...parts) => JSON.stringify(parts);
const project = (repo) => PROJECTS.find((p) => p.repo === repo);
const job = (short) => resume.EXPERIENCE.find((j) => (j.short ?? j.org) === short);
const onResume = (title) => resume.PROJECTS.find((p) => p.title.startsWith(title));

// What each place says of itself, on this page and on the resume
const SAID = {
  filesure: words(job("FileSure"), PROJECTS.find((p) => p.work === "FileSure")),
  zipnom: words(job("ZipNom")),
  tutedude: words(job("Tutedude")),
  portfolio: words(project("Portfolio"), onResume("Developer portfolio")),
  coach: words(project("english-coach"), onResume("AI English coach")),
  interview: words(project("interview-prep")),
  localshop: words(project("local-shop"), onResume("Local Shop")),
  crm: words(project("ai-first-hcp-interaction-crm"), onResume("AI-first HCP CRM")),
  wallet: words(project("RN-WALLET"), onResume("RN-Wallet")),
  todo: words(project("TODO-RN")),
  quickcart: words(project("quickcart-mern"), onResume("QuickCart")),
  studies: words(JOURNEY.find((item) => item.id === "machine-learning")),
};

// How a tool is written there, where that isn't its key's own name
const WRITTEN = {
  "CSS / SCSS": /design system|\bCSS\b/,
  "Responsive UI": /responsive/i,
  "Expo & Expo Router": /\bExpo\b/,
  "iOS apps": /\biOS\b/,
  "Android apps": /\bAndroid\b/,
  "App Store releases": /App Store/,
  "Google Play releases": /Google Play/,
  "OTA updates (EAS)": /over-the-air/,
  "RN Chart Kit & SVG": /Chart Kit/,
  "REST APIs": /\bAPIs?\b/,
  "Clerk Auth": /\bClerk\b/,
  "Web scraping": /scrap/i,
  "PostgreSQL · Neon": /PostgreSQL/,
  "Redis · Upstash": /Redis/,
  "TensorFlow · Keras": /TensorFlow/,
  "Matplotlib · Seaborn": /Matplotlib/,
  "Google Cloud (GCP)": /\bGCP\b/,
  "Cloud Storage (GCS)": /Cloud Storage/,
  "Kubernetes (K8s)": /Kubernetes/,
  "Jenkins CI/CD": /Jenkins/,
  React: /\bReact\b(?! Native)|\bMERN\b/,
  "Node.js": /Node\.js|\bMERN\b/,
  Express: /\bExpress\b|\bMERN\b/,
  MongoDB: /MongoDB|\bMERN\b/,
};
// This site's own code is the proof of these: what it's written in, and where it's live
const ITS_OWN_CODE = ["JavaScript", "Git", "Render", "Vercel"];

const literal = (name) => new RegExp(`(?<![\\w.])${name.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}(?![\\w])`);

test("each place names every tool said to be used there", () => {
  expect(Object.keys(SAID)).toEqual(PLACES.map((p) => p.id));
  for (const place of PLACES) {
    for (const tool of place.tools) {
      if (place.id === "portfolio" && ITS_OWN_CODE.includes(tool)) continue;
      expect(SAID[place.id], `${place.name}: ${tool}`).toMatch(WRITTEN[tool] ?? literal(tool));
    }
  }
});

test("the places' tools are keys, each once, and nothing named there was left out", () => {
  expect(new Set(TOOLS).size).toBe(TOOLS.length);
  for (const place of PLACES) {
    expect(new Set(place.tools).size, place.name).toBe(place.tools.length);
    for (const tool of place.tools) expect(TOOLS, place.name).toContain(tool);
    // The tools a project lists as its own, by their own names: each is lit there
    const tech = PROJECTS.find((p) => p.repo === place.project && p.repo)?.tech ?? [];
    for (const tool of tech.filter((t) => TOOLS.includes(t))) expect(place.tools, place.name).toContain(tool);
  }
  expect(usedAt("NetBird")).toEqual(["filesure"]);
  expect(usedAt("Postman")).toEqual(["filesure", "tutedude"]);
  expect(usedAt("Firebase")).toEqual(["localshop"]);
  expect(TOOLS.filter((t) => usedAt(t).length === 0)).toEqual([]); // every key lights a place
});

test("a place leads somewhere: its row on the timeline, or its card in Work", () => {
  for (const place of PLACES) {
    expect(["#work", "#journey"]).toContain(place.at);
    if (place.tab) expect(JOURNEY.map((item) => `jtab-${item.id}`)).toContain(place.tab);
    else if (place.project) expect(PROJECTS.map((p) => p.repo)).toContain(place.project);
    else expect(PROJECTS.map((p) => p.work)).toContain(place.name);
  }
});

test("the screen's lines are of tools, short, and their numbers are the site's own", () => {
  const all = words(PROFILE, PROJECTS, JOURNEY, REPO_CARDS, WORK_CONTRIBUTIONS, resume).replace(/(\d),(?=\d{3})/g, "$1");
  const spelled = { five: "five tools", eight: "eight fields", three: "" };
  for (const [tool, line] of Object.entries(NOTES)) {
    expect(TOOLS).toContain(tool);
    expect(line.length, line).toBeLessThanOrEqual(72);
    for (const n of line.replace(/(\d),(?=\d{3})/g, "$1").match(/\d[\d.]*\d|\d/g) ?? []) expect(all, `${tool}: ${line}`).toMatch(new RegExp(`(?<![\\d.])${n.replace(/\./g, "\\.")}(?!\\d)`));
    for (const [word, said] of Object.entries(spelled)) if (said && line.includes(`${word} `)) expect(all, line).toContain(said);
  }
  // "Three apps: FileSure, RN-Wallet and Todo"
  expect(usedAt("Expo & Expo Router")).toEqual(["filesure", "wallet", "todo"]);
});

test("a tool some place used always has its line, so the screen never says nothing shows it", () => {
  for (const tool of TOOLS) if (usedAt(tool).length) expect(NOTES, tool).toHaveProperty([tool]);
});

test("every group's keys fit its row", () => {
  expect(Math.max(...STACK.map((g) => g.items.length))).toBeLessThanOrEqual(13); // Stack.css's widest row
});
