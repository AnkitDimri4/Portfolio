// What moves without end on the home page holds still while its part is off the screen: the list is in unfold.css,
// lib/awake.js marks the parts. Chrome moves what's far away on the page's own thread. On 31 December the first screen's
// glows, 9,000 px up, kept the page at 60 frames a second for as long as anyone read about Stack.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";

const src = path.resolve(import.meta.dirname, "..");
const read = (file) => readFileSync(path.join(src, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const sheets = ["components", "sections"].flatMap((dir) => readdirSync(path.join(src, dir), { recursive: true }).filter((file) => file.endsWith(".css")).map((file) => path.join(dir, file)));

// Not on the home page's parts: a dialog's, a page's own backdrop; or gone in a moment, while someone waits for it
const ELSEWHERE = [".sched-skeleton", ".ambient--page span", ".human.is-checking .human-chip::after", ".human.is-checking .human-icon"];

const words = (text) => text.trim().replace(/\s+/g, " ");
/** The selectors of every rule that runs an animation forever. */
const endless = [...sheets, "styles/global.css"].flatMap((file) =>
  [...read(file).matchAll(/([^{};]+)\{([^{}]*)\}/g)].filter(([, , rule]) => /animation[\w-]*\s*:[^;]*\binfinite\b/.test(rule)).flatMap(([, selectors]) => selectors.split(",").map(words))
);
const held = [...read("styles/unfold.css").matchAll(/(?:\[data-away\]\)? ([^{},]+)|([^{},]+)\[data-away\] \{)/g)].map(([, within, itself]) => words(within ?? itself));

it("holds still everything that moves without end, where nobody sees it", () => {
  expect(endless.length).toBeGreaterThan(15);
  expect(endless.filter((selector) => !held.includes(selector) && !ELSEWHERE.includes(selector))).toEqual([]);
});

it("names nothing that isn't there any more", () => {
  expect([...held, ...ELSEWHERE].filter((selector) => !endless.includes(selector))).toEqual([]);
});
