import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PageAwake, sleepAgain } from "../lib/awake";
import { useTheme } from "../lib/theme";
import NeuralField from "./NeuralField";

// The hero's background waits until every part of the page is awake (lib/awake.js), then for a frame and a
// quiet moment (lib/idle.js): requestIdleCallback in a browser, 300 ms here (jsdom has none). A frame comes
// when a test says so, and jsdom's canvas can't draw, so what's told is whether it asks for frames.
let frames;
const draw = () => frames.splice(0).forEach((cb) => cb?.(performance.now()));
beforeEach(() => {
  frames = [];
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  vi.stubGlobal("requestAnimationFrame", vi.fn((cb) => frames.push(cb)));
  vi.stubGlobal("cancelAnimationFrame", vi.fn((id) => (frames[id - 1] = null)));
});
afterEach(() => {
  sleepAgain();
  document.documentElement.style.removeProperty("--field-ink");
  vi.restoreAllMocks();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** A canvas of 400 × 300 that notes each colour it fills with, for a visitor whose browser says yes to `media`. */
const canvasOn = (media) => {
  const inks = [];
  const context = new Proxy({}, { get: (_, key) => (key === "canvas" ? null : () => {}), set: (_, key, value) => (key === "fillStyle" && inks.push(value), true) });
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context);
  vi.spyOn(HTMLCanvasElement.prototype, "clientWidth", "get").mockReturnValue(400);
  vi.spyOn(HTMLCanvasElement.prototype, "clientHeight", "get").mockReturnValue(300);
  vi.stubGlobal("Path2D", class { moveTo() {} lineTo() {} });
  vi.stubGlobal("matchMedia", (query) => ({ matches: query === media, media: query, addEventListener() {}, removeEventListener() {} }));
  const root = document.documentElement;
  root.style.setProperty("--field-ink", "242, 239, 232");
  return { inks, root };
};

/** The page's theme switch. */
function Switch() {
  const [theme, setTheme] = useTheme();
  return <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>Theme</button>;
}

describe("the hero's moving background", () => {
  // Each of its frames took a slow phone longer than the slice of React's work beside it, so the parts below
  // the first screen woke later the sooner it moved (#392)
  it("keeps still until every part of the page is awake, then has a frame and a quiet moment first", () => {
    const { rerender } = render(<NeuralField />);
    vi.runAllTimers();
    expect(requestAnimationFrame).not.toHaveBeenCalled();

    rerender(<><NeuralField /><PageAwake /></>);
    expect(requestAnimationFrame).toHaveBeenCalledTimes(1); // the page's frame, not its own
    draw();
    expect(requestAnimationFrame).toHaveBeenCalledTimes(1);
    vi.runAllTimers();
    expect(requestAnimationFrame).toHaveBeenCalledTimes(2); // its first
  });

  it("never starts when it's taken off the page before then", () => {
    const { unmount } = render(<><NeuralField /><PageAwake /></>);
    draw();
    unmount(); // while waiting for the quiet moment
    vi.runAllTimers();
    expect(requestAnimationFrame).toHaveBeenCalledTimes(1);

    sleepAgain();
    render(<NeuralField />).unmount(); // while the page is asleep
    render(<PageAwake />);
    draw();
    vi.runAllTimers();
    expect(requestAnimationFrame).toHaveBeenCalledTimes(1);
  });

  it("with less motion asked for, its still picture is drawn again in the new theme's colours", () => {
    const { inks, root } = canvasOn("(prefers-reduced-motion: reduce)");
    render(<><NeuralField /><Switch /></>);
    expect(inks.at(-1)).toBe("rgba(242, 239, 232, 0.28)");
    root.style.setProperty("--field-ink", "20, 19, 16"); // the light theme's
    fireEvent.click(screen.getByRole("button", { name: "Theme" }));
    expect(inks.at(-1)).toBe("rgba(20, 19, 16, 0.28)");
  });

  // Drawn again for each frame, it kept a phone's processor busy for as long as the first screen showed (#392)
  it("on a touch screen, is drawn once and drifts as one picture, without asking for a frame of its own", () => {
    const { inks, root } = canvasOn("(pointer: coarse)");
    const { container } = render(<><NeuralField /><Switch /><PageAwake /></>);
    const canvas = container.querySelector("canvas");
    const drawn = inks.length;
    expect(drawn).toBeGreaterThan(0);
    expect(canvas).not.toHaveClass("is-drifting"); // the page still waits for its quiet moment

    draw();
    vi.runAllTimers();
    expect(canvas).toHaveClass("is-drifting");
    expect(requestAnimationFrame).toHaveBeenCalledTimes(1); // the page's, before that moment (lib/idle.js)
    expect(inks).toHaveLength(drawn);

    root.style.setProperty("--field-ink", "20, 19, 16"); // the light theme's: drawn again, while it drifts
    fireEvent.click(screen.getByRole("button", { name: "Theme" }));
    expect(inks.at(-1)).toBe("rgba(20, 19, 16, 0.28)");

    vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    fireEvent(document, new Event("visibilitychange"));
    expect(canvas).not.toHaveClass("is-drifting");
  });

  it("in a browser, cancels its idle callback the same way", () => {
    vi.stubGlobal("requestIdleCallback", vi.fn(() => 7));
    vi.stubGlobal("cancelIdleCallback", vi.fn());
    const { unmount } = render(<><NeuralField /><PageAwake /></>);
    draw();
    vi.runAllTimers();
    unmount();
    expect(cancelIdleCallback).toHaveBeenCalledWith(7);
  });
});
