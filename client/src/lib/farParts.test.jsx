// The parts a fresh visit left out of its start (index.html's head) come back once the visitor moves on: from the
// top, one in each quiet moment, so laying them out never holds a phone for long (lib/awake.js)
import { renderToString } from "react-dom/server";
import { fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import App from "../App";
import { PageAwake, sleepAgain } from "./awake";

const root = document.documentElement;
let frames;
/** A frame drawn, then a moment with nothing to do. */
const quiet = () => {
  frames.splice(0).forEach((cb) => cb?.(0));
  vi.runAllTimers();
};
beforeEach(() => {
  frames = [];
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  vi.stubGlobal("requestAnimationFrame", (cb) => frames.push(cb));
  root.classList.add("is-partial");
});
afterEach(() => {
  sleepAgain();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const Parts = () => (
  <>
    <section id="home" />
    <section id="work" data-far />
    <section id="stack" data-far />
    <section id="contact" data-far />
  </>
);
const left = () => [...document.querySelectorAll("[data-far]")].map((part) => part.id);

it("come back one at a time once the page is awake and the visitor moves on, and then it's whole", () => {
  const { rerender } = render(<Parts />);
  fireEvent.scroll(window);
  quiet();
  expect(left()).toEqual(["work", "stack", "contact"]); // still waking

  rerender(<><Parts /><PageAwake /></>);
  expect(root).toHaveClass("is-awake");
  quiet();
  quiet();
  expect(left()).toHaveLength(3); // awake, and nobody has moved on

  fireEvent.touchStart(document.body);
  fireEvent.click(document.body);
  quiet();
  expect(left()).toHaveLength(3); // a tap needs its answer first, and nothing below

  fireEvent.scroll(window);
  expect(left()).toHaveLength(3);
  quiet();
  expect(left()).toEqual(["stack", "contact"]);
  quiet();
  expect(left()).toEqual(["contact"]);
  quiet();
  expect(left()).toEqual([]);
  expect(root).toHaveClass("is-partial"); // the last one has a moment of its own too
  quiet();
  expect(root).not.toHaveClass("is-partial");
});

it("come back at the first key too, which may look for a word on the page", () => {
  render(<><Parts /><PageAwake /></>);
  fireEvent.keyDown(document.body, { key: "f", ctrlKey: true });
  quiet();
  expect(left()).toEqual(["stack", "contact"]);
});

it("come back by themselves when the visitor had scrolled before the page was awake", () => {
  vi.spyOn(window, "scrollY", "get").mockReturnValue(300);
  render(<><Parts /><PageAwake /></>);
  quiet();
  expect(left()).toEqual(["stack", "contact"]);
});

it("come back at once for someone who jumps far down, and what's on their screen stays where it is", () => {
  render(<><Parts /><PageAwake /></>);
  const scrollBy = vi.spyOn(window, "scrollBy").mockImplementation(() => {});
  const stack = document.getElementById("stack");
  document.elementFromPoint = () => stack;
  stack.getBoundingClientRect = () => ({ top: root.classList.contains("is-partial") ? -200 : 479 }); // the parts above were taller
  vi.spyOn(window, "scrollY", "get").mockReturnValue(window.innerHeight * 6);
  fireEvent.scroll(window);
  delete document.elementFromPoint;
  expect(root).not.toHaveClass("is-partial");
  expect(scrollBy).toHaveBeenCalledExactlyOnceWith({ top: 679, behavior: "instant" });
});

it("are left alone when the page became whole meanwhile, as when someone goes to a part", () => {
  render(<><Parts /><PageAwake /></>);
  fireEvent.scroll(window);
  quiet();
  root.classList.remove("is-partial");
  quiet();
  quiet();
  expect(left()).toEqual(["stack", "contact"]);
});

it("are every part of the home page below About", () => {
  vi.spyOn(console, "error").mockImplementation(() => {}); // useLayoutEffect "on the server": only here, where there's a window
  const page = new DOMParser().parseFromString(renderToString(<App />), "text/html");
  const parts = [...page.querySelectorAll("main > section, body > footer")];
  const names = (list) => list.map((part) => part.id || part.localName);
  expect(names(parts.filter((part) => !part.hasAttribute("data-far")))).toEqual(["home", "about"]);
  expect(names(parts.filter((part) => part.hasAttribute("data-far")))).toEqual(["work", "journey", "stack", "certificates", "ask", "contact", "footer"]);
});
