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

/** Goes last in the page: React runs its effect once every part above it has been taken over. Draws nothing. */
export const PageAwake = () => {
  useEffect(() => {
    awake = true;
    const callbacks = [...waiting];
    waiting.clear();
    callbacks.forEach((callback) => callback());
  }, []);
  return null;
};

/** For the tests: a page still asleep. */
export const sleepAgain = () => {
  awake = false;
  waiting.clear();
};
