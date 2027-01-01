// The hero's code card: its code is typed into an empty editor by writing the letters, not by drawing the
// card again at each step, which kept React from taking over the rest of the page on a slow phone (#387).
import { Profiler } from "react";
import { readFileSync } from "node:fs";
import { act, render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import CodeCard from "./CodeCard";

const lines = () => [...document.querySelectorAll(".code-text")].map((l) => l.textContent);
const cursor = () => [...document.querySelectorAll(".code-line")].findIndex((l) => l.classList.contains("is-at"));
const media = window.matchMedia;

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("IntersectionObserver", undefined); // no observer: in view at once
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  window.matchMedia = media;
  document.body.innerHTML = "";
});

it("types the code letter by letter to its end, the card drawn again only once it's done", () => {
  document.body.innerHTML = renderToString(<CodeCard />);
  const whole = lines(); // the page the build writes has all of it, unseen until it's typed
  expect(whole.at(0)).toBe("const engineer = {");
  expect(whole.at(-1)).toBe('engineer.ship("your next product");');
  document.body.innerHTML = "";

  const drawn = vi.fn();
  render(
    <Profiler id="card" onRender={drawn}>
      <CodeCard />
    </Profiler>
  );
  const first = drawn.mock.calls.length;
  expect(cursor()).toBe(0);
  act(() => vi.advanceTimersByTime(700));
  expect(document.querySelector(".code-body")).toHaveClass("is-typed");
  expect(lines().join("")).toBe("");

  act(() => vi.advanceTimersByTime(22 * 10)); // 30 letters: the first line's 18, and 12 of the second's
  expect(lines().slice(0, 3)).toEqual([whole[0], whole[1].slice(0, 12), ""]);
  expect(cursor()).toBe(1);
  expect(document.querySelector(".code-term")).not.toHaveClass("is-done");
  expect(drawn).toHaveBeenCalledTimes(first);

  act(() => vi.advanceTimersByTime(10_000));
  expect(lines()).toEqual(whole);
  expect(cursor()).toBe(whole.length - 1);
  expect(document.querySelectorAll(".code-line.is-at")).toHaveLength(1);
  expect(document.querySelector("code div")).toBeNull(); // only words may stand inside <code>
  expect(document.querySelector(".code-term")).toHaveClass("is-done");
  expect(drawn).toHaveBeenCalledTimes(first + 1);
  expect(vi.getTimerCount()).toBe(0);
});

it("types nothing with less motion, or without JavaScript: the code is there from the start", () => {
  window.matchMedia = (query) => ({ matches: query.includes("reduce"), media: query, addEventListener() {}, removeEventListener() {} });
  render(<CodeCard />);
  act(() => vi.advanceTimersByTime(10_000));
  expect(lines()[1]).toBe('  name: "Ankit Dimri",');
  expect(document.querySelector(".code-body")).not.toHaveClass("is-typed");
  // and seen, by the stylesheet alone: it hides anything only where there's motion, and the page's scripts
  const css = readFileSync(`${import.meta.dirname}/CodeCard.css`, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const moving = css.indexOf("@media (prefers-reduced-motion: no-preference) {");
  const hides = [...css.matchAll(/([^{}]+)\{[^{}]*(?:visibility: hidden|opacity: 0;)[^{}]*\}/g)].filter(([, selector]) => /code-(text|term)/.test(selector));
  expect(hides).toHaveLength(2);
  for (const hide of hides) {
    expect(hide.index).toBeGreaterThan(moving);
    expect(hide[1]).toContain(":root:not(.no-scripts) ");
  }
});

it("types nothing until it's seen: never on a phone, which doesn't show it", () => {
  vi.unstubAllGlobals(); // the tests' observer never says it's in view
  render(<CodeCard />);
  act(() => vi.advanceTimersByTime(10_000));
  expect(document.querySelector(".code-body")).not.toHaveClass("is-typed");
  expect(vi.getTimerCount()).toBe(0);
});

it("stops when it's taken off the page, before the typing or in the middle of it", () => {
  for (const after of [300, 1500]) {
    const { unmount } = render(<CodeCard />);
    act(() => vi.advanceTimersByTime(after));
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  }
});
