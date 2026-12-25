// @vitest-environment jsdom
// The visits of public/'s own pages (visits-page.js), run as the browser runs it: a plain script with the
// page's name on its tag, after web-vitals. The library here is a fake that gives each timing at once.
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const read = (file) => readFileSync(path.join(process.cwd(), "src/lib", file), "utf8"); // the tests run from client/
const SCRIPT = read("./visits-page.js");
const VALUES = { LCP: 812.4, INP: 40.2, CLS: 0.01234, FCP: 500.6, TTFB: 201 };
const run = (page = "freelance", values = VALUES) => {
  window.webVitals = Object.fromEntries(["LCP", "INP", "CLS", "FCP", "TTFB"].map((name) => [`on${name}`, (keep) => name in values && keep({ name, value: values[name] })]));
  const tag = document.createElement("script");
  if (page) tag.setAttribute("data-page", page);
  Object.defineProperty(document, "currentScript", { configurable: true, get: () => tag });
  new Function(SCRIPT)();
};
const textOf = (blob) =>
  new Promise((done) => {
    const reader = new FileReader();
    reader.onload = () => done(reader.result);
    reader.readAsText(blob);
  });
// as a browser does when a visitor leaves: "pagehide" first, then hidden, when the library gives its last values
const leave = () => {
  window.dispatchEvent(new Event("pagehide"));
  expect(navigator.sendBeacon.mock.calls.length, "sent before the last timings were in").toBe(sentSoFar);
  Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" });
  document.dispatchEvent(new Event("visibilitychange"));
  sentSoFar = navigator.sendBeacon.mock.calls.length;
};
const sent = async (i = 0) => ({ url: navigator.sendBeacon.mock.calls[i][0], type: navigator.sendBeacon.mock.calls[i][1].type, body: JSON.parse(await textOf(navigator.sendBeacon.mock.calls[i][1])) });

let agent;
let sentSoFar;
beforeEach(() => {
  sentSoFar = 0;
  agent = vi.spyOn(navigator, "userAgent", "get").mockReturnValue("Mozilla/5.0 (Windows NT 10.0) Chrome/143.0");
  navigator.sendBeacon = vi.fn(() => true);
  window.matchMedia = vi.fn((query) => ({ matches: false, media: query }));
  window.VISITS_API = "https://api.example";
});
afterEach(() => {
  vi.restoreAllMocks();
  delete navigator.sendBeacon;
  delete window.VISITS_API;
  delete window.webVitals;
  delete document.currentScript;
  delete document.visibilityState;
});

describe("a visit to a page of public/'s", () => {
  it("is sent once, as the visitor leaves: the page, the device and the timings alone", async () => {
    run();
    expect(navigator.sendBeacon).not.toHaveBeenCalled();
    leave();
    leave();
    expect(navigator.sendBeacon).toHaveBeenCalledTimes(1);
    expect(await sent()).toEqual({
      url: "https://api.example/api/v1/portfolio/vitals",
      type: "text/plain",
      body: { page: "freelance", device: "desktop", lcp: 812, inp: 40, cls: 0.012, fcp: 501, ttfb: 201 },
    });
  });

  it("says a phone by its width, and leaves out what the browser didn't measure", async () => {
    window.matchMedia = vi.fn((query) => ({ matches: query === "(max-width: 767px)" }));
    run("freelance", { FCP: 900 });
    leave();
    expect((await sent()).body).toEqual({ page: "freelance", device: "mobile", fcp: 900 });
  });

  it("isn't sent by robots, my own machine, a page without its name, or with nothing measured", () => {
    for (const robot of ["Mozilla/5.0 Chrome-Lighthouse", "HeadlessChrome/143", "Mozilla/5.0 (compatible; Googlebot/2.1)"]) {
      agent.mockReturnValue(robot);
      run();
      leave();
    }
    agent.mockReturnValue("Mozilla/5.0 Chrome/143.0");
    run(null);
    leave();
    run("freelance", {});
    leave();
    delete window.VISITS_API; // jsdom is on localhost
    run();
    leave();
    expect(navigator.sendBeacon).not.toHaveBeenCalled();
  });
});

describe("the same as lib/vitals.js, which counts the other pages", () => {
  it("leaves out the same robots, and calls the same width a phone", () => {
    const others = read("./vitals.js");
    const robots = (code) => /NOT_A_VISITOR = (\/.+\/i);/.exec(code)[1];
    expect(robots(SCRIPT)).toBe(robots(others));
    const phone = (code) => /matchMedia\S*\("([^"]+)"\)/.exec(code)[1];
    expect(phone(SCRIPT)).toBe(phone(others));
  });
});
