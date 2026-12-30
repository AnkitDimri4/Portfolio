import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useTheme } from "../lib/theme";
import NeuralField from "./NeuralField";

// The hero's background waits for an idle moment before its first frame: requestIdleCallback in a
// browser, 300 ms here (jsdom has none). Frames are only counted: jsdom's canvas can't draw.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  vi.stubGlobal("requestAnimationFrame", vi.fn(() => 1));
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** The page's theme switch. */
function Switch() {
  const [theme, setTheme] = useTheme();
  return <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>Theme</button>;
}

describe("the hero's moving background", () => {
  it("starts once the page has had an idle moment", () => {
    render(<NeuralField />);
    expect(requestAnimationFrame).not.toHaveBeenCalled();
    vi.runAllTimers();
    expect(requestAnimationFrame).toHaveBeenCalledTimes(1);
  });

  it("never starts when it's taken off the page before then", () => {
    const { unmount } = render(<NeuralField />);
    unmount();
    vi.runAllTimers();
    expect(requestAnimationFrame).not.toHaveBeenCalled();
  });

  it("with less motion asked for, its still picture is drawn again in the new theme's colours", () => {
    const inks = [];
    const context = new Proxy({}, { get: (_, key) => (key === "canvas" ? null : () => {}), set: (_, key, value) => (key === "fillStyle" && inks.push(value), true) });
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context);
    vi.spyOn(HTMLCanvasElement.prototype, "getBoundingClientRect").mockReturnValue({ width: 400, height: 300, left: 0, top: 0 });
    vi.stubGlobal("Path2D", class { moveTo() {} lineTo() {} });
    vi.stubGlobal("matchMedia", (query) => ({ matches: query.includes("reduce"), media: query, addEventListener() {}, removeEventListener() {} }));
    const root = document.documentElement;
    root.style.setProperty("--field-ink", "242, 239, 232");
    render(<><NeuralField /><Switch /></>);
    expect(inks.at(-1)).toBe("rgba(242, 239, 232, 0.28)");
    root.style.setProperty("--field-ink", "20, 19, 16"); // the light theme's
    fireEvent.click(screen.getByRole("button", { name: "Theme" }));
    expect(inks.at(-1)).toBe("rgba(20, 19, 16, 0.28)");
    root.style.removeProperty("--field-ink");
    vi.restoreAllMocks();
  });

  it("in a browser, cancels its idle callback the same way", () => {
    vi.stubGlobal("requestIdleCallback", vi.fn(() => 7));
    vi.stubGlobal("cancelIdleCallback", vi.fn());
    const { unmount } = render(<NeuralField />);
    unmount();
    expect(cancelIdleCallback).toHaveBeenCalledWith(7);
  });
});
