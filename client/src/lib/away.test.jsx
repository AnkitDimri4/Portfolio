// A part of the home page that's off the screen is marked (`data-away`), so what decorates it without end holds still
// there: unfold.css, whose list endless.test.js checks
import { render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PageAwake, sleepAgain } from "./awake";

let watchers;
beforeEach(() => {
  watchers = [];
  vi.stubGlobal("IntersectionObserver", class {
    constructor(report, options) {
      Object.assign(this, { report, options, seen: [] });
      watchers.push(this);
    }
    observe(el) { this.seen.push(el); }
    disconnect() { this.seen = []; }
  });
});
afterEach(() => {
  sleepAgain();
  vi.unstubAllGlobals();
});

const away = () => [...document.querySelectorAll("[data-away]")].map((el) => el.id);

it("marks each part, glow and live signal that's off the screen, and only while it is", () => {
  const { unmount } = render(
    <>
      <main>
        <section id="home" />
        <section id="work">
          <div className="ambient"><span id="glow" /></div>
          <span className="live-signal" id="live" />
          <p id="words" />
        </section>
      </main>
      <footer id="foot" />
      <PageAwake />
    </>
  );
  expect(watchers).toHaveLength(1);
  const [{ seen, report }] = watchers;
  expect(seen.map((el) => el.id).sort()).toEqual(["foot", "glow", "home", "live", "work"]);
  expect(away()).toEqual([]); // nothing until the browser says where each is

  const at = (...inSight) => report(seen.map((target) => ({ target, isIntersecting: inSight.includes(target.id) })));
  at("home");
  expect(away()).toEqual(["work", "glow", "live", "foot"]);
  at("work", "live"); // a long part, whose glow is still further down
  expect(away()).toEqual(["home", "glow", "foot"]);

  unmount();
  expect(watchers[0].seen).toEqual([]);
});
