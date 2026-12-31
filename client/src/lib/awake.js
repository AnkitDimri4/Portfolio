// When the whole of the home page is awake: React has taken over every part of it the build wrote (App.jsx),
// so a tap anywhere is answered. What nobody waits for comes after that, and never slows it down: the hero's
// moving background, whose every frame took a slow phone longer than the slice of React's work beside it,
// and the API's newer numbers, which make React start its slices again when they land in the hero.
import { useEffect } from "react";
import { afterLoad } from "./idle";

let awake = false;
const waiting = new Set();

/** Runs `callback` once the page is awake and has a quiet moment (lib/idle.js). Returns a function that cancels it. */
export const afterAwake = (callback) => {
  let settle = () => {};
  const go = () => {
    settle = afterLoad(callback);
  };
  if (awake) go();
  else waiting.add(go);
  return () => {
    waiting.delete(go);
    settle();
  };
};

/** Runs `callback` once the visitor moves on: at the first scroll, or the first key (which may look for a word). */
const atFirstMove = (callback) => {
  const go = () => {
    window.removeEventListener("scroll", go);
    window.removeEventListener("keydown", go);
    callback();
  };
  if (window.scrollY > 0) return go();
  window.addEventListener("scroll", go, { passive: true });
  window.addEventListener("keydown", go);
};

/** The whole page at once, for someone already far down it (the scroll bar): what they see stays where it is. */
const layOutAtOnce = () => {
  const seen = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2);
  const was = seen?.getBoundingClientRect().top;
  document.documentElement.classList.remove("is-partial");
  if (seen) window.scrollBy({ top: seen.getBoundingClientRect().top - was, behavior: "instant" });
};

/**
 * Lays out the parts a fresh visit left out of its start (index.html), once the visitor moves on: from the top,
 * one in each quiet moment, so it's done before anyone gets there. Not sooner: a tap on the first screen should
 * never wait for a part nobody has asked for yet.
 */
const layOutTheRest = () => {
  const root = document.documentElement;
  if (!root.classList.contains("is-partial")) return;
  const parts = [...document.querySelectorAll("[data-far]")];
  const next = () => {
    if (!root.classList.contains("is-partial")) return; // whole by now: someone went to a part
    const part = parts.shift();
    if (!part) return root.classList.remove("is-partial");
    part.removeAttribute("data-far");
    afterLoad(next);
  };
  atFirstMove(() => (window.scrollY > window.innerHeight ? layOutAtOnce() : afterLoad(next)));
};

/**
 * Marks each part of the page that's off the screen (`data-away`), so what decorates it without end holds still there
 * (unfold.css). A part can be many screens long, so its glows and its live signal are marked by themselves. Returns a
 * function that stops watching.
 */
const markWhatsAway = () => {
  const watcher = new IntersectionObserver((parts) => parts.forEach((part) => part.target.toggleAttribute("data-away", !part.isIntersecting)), { rootMargin: "100px 0px" });
  document.querySelectorAll("main > *, body footer, .live-signal, .ambient span").forEach((part) => watcher.observe(part));
  return () => watcher.disconnect();
};

/** Goes last in the page: React runs its effect once every part above it has been taken over. Draws nothing. */
export const PageAwake = () => {
  useEffect(() => {
    awake = true;
    document.documentElement.classList.add("is-awake"); // for the style sheet's endless decorations (unfold.css)
    const callbacks = [...waiting];
    waiting.clear();
    callbacks.forEach((callback) => callback());
    layOutTheRest();
    return markWhatsAway();
  }, []);
  return null;
};

/** For the tests: a page still asleep. */
export const sleepAgain = () => {
  awake = false;
  waiting.clear();
  document.documentElement.classList.remove("is-awake", "is-partial");
};
