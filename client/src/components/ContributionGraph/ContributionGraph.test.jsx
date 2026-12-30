import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FILESURE_LAUNCHES, PROJECTS } from "../../data/profile";
import { EXPERIENCE } from "../../data/resume";
import ACTIVITY from "../../data/workActivity.json";
import ContributionGraph, { TOTAL } from "./ContributionGraph";

afterEach(() => vi.unstubAllGlobals());

describe("the GitHub contribution graph", () => {
  it("leaves its squares out of the page the build writes, keeping its size, months and summary", () => {
    const html = renderToString(<ContributionGraph title="GitHub activity at FileSure" />);
    expect(html).not.toContain("<rect");
    expect(html).toMatch(/viewBox="0 0 [\d.]+ [\d.]+"/);
    expect(html).toMatch(/<text [^>]*>[A-Z][a-z]{2}<\/text>/);
    expect(html).toContain(`${TOTAL.toLocaleString("en-US")} contributions on`);
  });

  it("draws a square for every day once it comes near, each saying that day's contributions", () => {
    vi.stubGlobal("IntersectionObserver", undefined); // no observer: near at once
    render(<ContributionGraph />);
    const squares = screen.getByRole("img", { name: /contributions on \d+ days/ }).querySelectorAll("rect");
    expect(squares).toHaveLength(Object.keys(ACTIVITY).length);
    expect(squares[0].querySelector("title").textContent).toMatch(/^\d+ [A-Z][a-z]{2}: \d+ contributions?$/);
  });

  it("shows each month's total under the days, in the page from the start, the most lit", () => {
    document.body.innerHTML = renderToString(<ContributionGraph />);
    const months = screen.getByRole("list", { name: "Contributions month by month" });
    const shown = [...months.children].map((li) => [li.querySelector(".label").textContent, Number(li.querySelector(".cgraph-n").textContent.replace(/,/g, "")), li.className]);
    const names = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
    const sums = new Map();
    for (const [date, n] of Object.entries(ACTIVITY)) sums.set(names[Number(date.slice(5, 7)) - 1], (sums.get(names[Number(date.slice(5, 7)) - 1]) ?? 0) + n);
    const most = Math.max(...sums.values());
    expect(shown).toEqual([...sums].map(([name, n]) => [name, n, n === most ? "is-most" : ""]));
    expect(shown.reduce((sum, [, n]) => sum + n, 0)).toBe(TOTAL);
    // each bar as tall as its share of the most
    expect([...months.querySelectorAll(".cgraph-bar")].map((bar) => Number(bar.style.getPropertyValue("--h")))).toEqual(shown.map(([, n]) => Number((n / most).toFixed(3))));
    document.body.innerHTML = "";
  });

  it("marks the days the apps went live, and names them: the resume's own dates", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    const { container } = render(<ContributionGraph marks={FILESURE_LAUNCHES} />);
    expect(container.querySelectorAll(".cgraph-mark")).toHaveLength(2);
    const titles = [...container.querySelectorAll("rect title")].map((t) => t.textContent).filter((t) => /live/.test(t));
    expect(titles).toEqual([`13 Jul: ${ACTIVITY["2026-07-13"]} contributions, live on Google Play`, `3 Aug: ${ACTIVITY["2026-08-03"]} contributions, live on the App Store`]);
    expect(container.querySelector(".cgraph-note")).toHaveTextContent("Live: 13 Jul on Google Play, 3 Aug on the App Store");
    // said so on the resume, and on the card that shows it
    const said = JSON.stringify(EXPERIENCE.find((job) => job.short === "FileSure"));
    expect(said).toMatch(/on Google Play on 13 July 2026/);
    expect(said).toMatch(/on the App Store on 3 Aug 2026/);
    expect(PROJECTS.find((p) => p.work === "FileSure").launches).toBe(FILESURE_LAUNCHES);
  });

  it("names the busiest day, and no launch where there are none to name", () => {
    const { container } = render(<ContributionGraph />);
    const most = Math.max(...Object.values(ACTIVITY));
    expect(container.querySelector(".cgraph-note")).toHaveTextContent(new RegExp(`^Busiest day, \\d+ [A-Z][a-z]{2}: ${most} contributions$`));
    expect(container.querySelector(".cgraph-mark")).toBeNull();
  });
});
