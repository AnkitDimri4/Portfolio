// The home page's numbers, months and clock from plain sums: the same words Intl gives, without its cost
import { StrictMode } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { clock, monthYear, num } from "./figures";

afterEach(() => vi.restoreAllMocks());

describe("num", () => {
  it("groups whole numbers as toLocaleString does", () => {
    for (const n of [0, 7, 42, 999, 1000, 1299, 9999, 10000, 25000, 999999, 1000000, 123456789]) expect(num(n), n).toBe(n.toLocaleString("en-US"));
  });

  it("keeps as many decimals as it's asked for, all the way up a count", () => {
    for (const decimals of [0, 1, 2]) {
      const intl = new Intl.NumberFormat("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
      for (let n = 0; n < 40_000; n = n * 1.07 + 0.37) expect(num(n, decimals), `${n} to ${decimals}`).toBe(intl.format(n));
    }
  });
});

describe("monthYear", () => {
  it("is the month in India, a day that has already turned there included", () => {
    const intl = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
    // Every day of five years, in the minutes either side of India's midnight (18:30 UTC) and at noon
    for (let day = Date.UTC(2023, 0, 1); day < Date.UTC(2028, 0, 1); day += 864e5)
      for (const time of ["12:00:00", "18:29:59", "18:30:00"]) {
        const at = `${new Date(day).toISOString().slice(0, 10)}T${time}Z`;
        if (monthYear(at) !== intl.format(new Date(at))) expect(monthYear(at), at).toBe(intl.format(new Date(at)));
      }
    expect(monthYear("2026-12-31T18:29:59Z")).toBe("Dec 2026");
    expect(monthYear("2026-12-31T18:30:00Z")).toBe("Jan 2027");
    expect(monthYear("2026-12-30")).toBe("Dec 2026"); // a day alone, as the site's own counts have it
  });
});

describe("clock", () => {
  it("reads as Intl's does, every minute of a day in India", () => {
    const intl = new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });
    const words = (text) => text.replace(/\s/g, " "); // some browsers' own space before PM is a narrow one
    for (let minute = 0; minute < 1440; minute++) {
      const at = new Date(Date.UTC(2026, 11, 31, 0, minute));
      if (clock(at) !== words(intl.format(at))) expect(clock(at), at.toISOString()).toBe(words(intl.format(at)));
    }
    expect(clock(new Date("2026-12-31T18:30:00Z"))).toBe("12:00 AM");
    expect(clock(new Date("2026-12-31T06:35:00Z"))).toBe("12:05 PM");
  });
});

// The first use of Intl loads the browser's language and time-zone tables, in one piece: 50 to 100 ms on a slow
// phone, inside the task that starts the page (#392). Schedule a call uses it, and only once it opens.
it("the home page starts, and draws every part, without Intl or toLocaleString", async () => {
  const used = [];
  for (const [owner, name] of [[Intl, "DateTimeFormat"], [Intl, "NumberFormat"], [Number.prototype, "toLocaleString"], [Date.prototype, "toLocaleString"], [Date.prototype, "toLocaleDateString"], [Date.prototype, "toLocaleTimeString"]]) {
    const original = owner[name];
    vi.spyOn(owner, name).mockImplementation(function (...args) {
      used.push(`${name} ${new Error().stack.split("\n").slice(2, 5).join(" ")}`);
      return new.target ? new original(...args) : original.apply(this, args);
    });
  }
  vi.resetModules(); // so its files run again, from their first line
  const { default: App } = await import("../App");
  render(<StrictMode><App /></StrictMode>);
  expect(screen.getAllByText(/IST$/).length).toBeGreaterThan(0); // its clocks are running
  cleanup();
  expect(used).toEqual([]);
});
