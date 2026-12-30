import { act, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import Footer from "./Footer";

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

const at = (iso, offset) => {
  vi.setSystemTime(new Date(iso));
  vi.spyOn(Date.prototype, "getTimezoneOffset").mockReturnValue(offset);
  // The visitor's own clock, as their zone would show it
  const local = () => new Date(Date.now() - offset * 60_000);
  vi.spyOn(Date.prototype, "getHours").mockImplementation(() => local().getUTCHours());
  vi.spyOn(Date.prototype, "getMinutes").mockImplementation(() => local().getUTCMinutes());
};
const says = () => document.querySelector(".call-say").textContent;
const clocks = () => [...document.querySelectorAll(".call-clocks time")].map((t) => t.textContent);

test("a visitor in New York sees both clocks, the gap, and my hours on theirs", () => {
  at("2026-12-30T15:00:00Z", 300); // 8:30 PM in India, 10 AM there
  render(<Footer />);
  expect(clocks()).toEqual(["08:30 PM IST", "10:00 AM"]);
  expect(says()).toBe("I'm 10 h 30 min ahead of you. I usually take calls on weekdays in India, 11:30 PM – 12:30 PM your time: now is good.");
  expect(document.querySelectorAll(".call-day-open")).toHaveLength(3);
  expect(document.querySelector(".call-day-now").style.left).toBe("41.67%"); // 10 of 24 hours
  expect(screen.getByRole("button", { name: "Schedule a call" })).toBeInTheDocument();
});

test("outside my hours it doesn't say now is good, and it follows the clock", () => {
  at("2026-12-30T17:29:50Z", 0); // 10:59 PM in India
  render(<Footer />);
  expect(says()).toMatch(/now is good\.$/);
  act(() => void vi.advanceTimersByTime(15_000));
  expect(clocks()[0]).toBe("11:00 PM IST");
  expect(says()).toMatch(/your time\.$/);
});

test("a visitor on my own clock isn't told what's theirs and what's mine", () => {
  at("2026-12-30T04:00:00Z", -330); // 9:30 AM in India
  render(<Footer />);
  expect(clocks()).toEqual(["09:30 AM IST", "09:30 AM"]);
  expect(says()).toBe("Same time as yours. I usually take calls on weekdays, 10:00 AM – 11:00 PM.");
});

test("pre-rendered, no time is made up: blanks, and my hours as India's", () => {
  document.body.innerHTML = renderToString(<Footer />);
  expect(clocks()).toEqual(["--:-- -- IST", "--:-- --"]);
  expect(says()).toBe("My time is India's. I usually take calls on weekdays, 10:00 AM – 11:00 PM.");
  expect(document.querySelector(".call-day-now")).toBeNull();
});
