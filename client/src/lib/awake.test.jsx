// The home page as a slow phone starts it. React takes it over, and draws the API's newer numbers, in short slices
// with a turn for the browser in between, so a tap or a scroll never waits for the whole of either: as one
// piece each they held a phone for a fifth and a tenth of a second (#392). And what nobody waits for comes last.
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import App from "../App";
import { PROJECTS } from "../data/profile";
import { setSnapshot, snapshotScript } from "./api";

vi.mock("./vitals.js?home", () => ({ reportVitals: () => {} }));

const GITHUB = "/api/v1/portfolio/github";
const NAME = PROJECTS.find((project) => project.repo).repo;
const github = (commits) => ({
  status: "success",
  totalCommits: commits,
  repos: [{ name: NAME, url: `https://github.com/AnkitDimri4/${NAME}`, commits, language: "JavaScript", pushedAt: "2026-12-01T10:00:00Z", stars: 0 }],
  fetchedAt: "2026-12-30T10:00:00Z",
});

// React marks each element of the page's own as it takes it over
const taken = (el) => Object.keys(el).some((key) => key.startsWith("__reactFiber$"));

let turns; // how many times React has been given the thread
let first; // the elements of the nav and the hero it hasn't taken over yet
let most; // the most of those it took over in one turn
beforeEach(() => {
  turns = 0;
  first = [];
  most = 0;
  const real = globalThis.setImmediate; // what React waits its turn with here (a message to itself, in a browser)
  vi.stubGlobal("setImmediate", (work, ...args) =>
    real(() => {
      turns += 1;
      work(...args);
      const left = first.filter((el) => !taken(el));
      most = Math.max(most, first.length - left.length);
      first = left;
    })
  );
  // Every look at the clock finds another millisecond gone: a slice (5 ms) is over after a few pieces of work
  let now = 0;
  vi.spyOn(performance, "now").mockImplementation(() => (now += 1));
  vi.stubGlobal("Image", class { set src(_) { setTimeout(() => this.onload()); } }); // the API is awake
  // A phone: a touch screen, whose hero has no loop to go on drawing after the test
  vi.stubGlobal("matchMedia", (query) => ({ matches: query === "(pointer: coarse)", media: query, addEventListener() {}, removeEventListener() {} }));
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", false);
  vi.resetModules(); // so React starts with this clock
});
afterEach(() => {
  setSnapshot({});
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

test("on a slow phone the browser gets its turns between the pieces: as the hero wakes, and as newer numbers are drawn", { timeout: 30_000 }, async () => {
  // The page as the build writes it, with the API's answer of that day. (React warns about useLayoutEffect "on
  // the server": only here, where the server has a window.)
  const errors = vi.spyOn(console, "error").mockImplementation(() => {});
  setSnapshot({ [GITHUB]: github(41) });
  const html = renderToString(<StrictMode><App /></StrictMode>);
  errors.mockClear();
  document.body.innerHTML = `<div id="root">${html}</div>${snapshotScript({ [GITHUB]: github(41) })}`;
  const clock = document.querySelector("#home time");
  const commits = () => document.querySelector(".lane--log").textContent.match(/(\d+) commits/)[1];
  expect(clock.textContent).toContain("--:--");
  expect(commits()).toBe("41");
  first = [...document.querySelectorAll(".nav *, #home *")];
  expect(first.length).toBeGreaterThan(100);

  let awake = false;
  let asked = null; // whether the page was awake when the API was asked
  let answer;
  vi.stubGlobal("fetch", vi.fn((url) => new Promise((resolve) => {
    if (!String(url).endsWith(GITHUB)) return;
    asked = awake;
    answer = () => resolve({ ok: true, status: 200, json: async () => github(43) });
  })));
  const { afterAwake } = await import("./awake");
  afterAwake(() => (awake = true));

  await import("../main.jsx");
  await vi.waitFor(() => expect(clock.textContent).not.toContain("--:--"), { timeout: 10_000 }); // the hero is awake
  expect(first).toEqual([]);
  expect(most).toBeLessThan(20);
  expect(asked).toBe(null);

  await vi.waitFor(() => expect(asked).toBe(true), { timeout: 10_000 });
  turns = 0;
  answer();
  await vi.waitFor(() => expect(commits()).toBe("43"), { timeout: 10_000 });
  expect(turns).toBeGreaterThan(50);
  expect(errors.mock.calls.map(([message]) => message)).toEqual([]); // the page was what React expected to find
});
