import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { JOURNEY } from "../../data/profile";
import { render as renderPage } from "../../entry-server";
import Journey from "./Journey";

const tab = (item) => document.getElementById(`jtab-${item.id}`);
const panel = (item) => document.getElementById(`jpanel-${item.id}`);
const shown = () => JOURNEY.filter((item) => !panel(item).hidden).map((item) => item.id);
const byId = (id) => JOURNEY.find((item) => item.id === id);
// Every set of parts, by the stretch it belongs to: a one-role job's own, or each role's
const setsOf = (item) => (item.highlights ? [item.highlights] : (item.roles ?? []).map((r) => r.highlights).filter(Boolean));

// The resume's dates change as I edit them, so what's expected is worked out here, on its own
const NAMES = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const monthOf = (date) => {
  const [name, year] = (date === "Present" ? import.meta.env.VITE_BUILT : date).split(" ");
  return Number(year) * 12 + NAMES.indexOf(name);
};
const everyMonth = ({ start, end }) => {
  const list = [];
  for (let m = monthOf(start); m <= monthOf(end); m += 1) list.push(m);
  return list;
};

describe("the Journey's timeline", () => {
  it("has a row for each job and each stretch of learning, with how long it was", () => {
    render(<Journey />);
    expect(screen.getAllByRole("tab")).toHaveLength(JOURNEY.length);
    for (const item of JOURNEY) {
      expect(item.id).toMatch(/^[a-z0-9-]+$/); // it's in ids, which spaces would break
      const all = new Set(item.spans.flatMap(everyMonth)).size; // a month in two roles counts once
      const said = [[Math.floor(all / 12), "yr"], [all % 12, "mo"]].filter(([n]) => n).map(([n, unit]) => `${n} ${unit}${n > 1 ? "s" : ""}`).join(" ");
      expect(tab(item)).toHaveTextContent(`${item.short} ${item.kind} ${said}`);
    }
  });

  it("draws each one between its first month and its last, a bar for each role", () => {
    const { container } = render(<Journey />);
    const years = [...container.querySelectorAll(".jline-years span")].map((y) => Number(y.textContent));
    const all = JOURNEY.flatMap((item) => item.spans.flatMap(everyMonth));
    expect(years[0]).toBe(Math.floor(Math.min(...all) / 12));
    expect(years.at(-1)).toBe(Math.floor(Math.max(...all) / 12));
    expect(years).toEqual(years.map((_, i) => years[0] + i)); // none skipped
    const month = 100 / (years.length * 12);
    for (const item of JOURNEY) {
      const bars = [...tab(item).querySelectorAll(".jrow-bar")];
      expect(bars).toHaveLength(item.spans.length);
      bars.forEach((bar, i) => {
        const at = everyMonth(item.spans[i]);
        expect(parseFloat(bar.style.left), item.short).toBeCloseTo((at[0] - years[0] * 12) * month, 1);
        expect(parseFloat(bar.style.width), item.short).toBeCloseTo(at.length * month, 1);
        expect(parseFloat(bar.style.left) + parseFloat(bar.style.width)).toBeLessThanOrEqual(100.01);
      });
    }
  });

  it("opens FileSure first, and the one that's pressed", () => {
    render(<Journey />);
    expect(shown()).toEqual(["filesure"]);
    expect(tab(byId("filesure"))).toHaveAttribute("aria-selected", "true");
    fireEvent.click(tab(byId("zipnom")));
    expect(shown()).toEqual(["zipnom"]);
    expect(tab(byId("zipnom"))).toHaveAttribute("aria-selected", "true");
    expect(tab(byId("filesure"))).toHaveAttribute("aria-selected", "false");
    expect(within(panel(byId("zipnom"))).getByRole("heading", { name: "Software Engineer" })).toBeVisible();
  });

  it("brings a pressed row's words into view when they'd open below the window's edge, the row still in sight", () => {
    const { container } = render(<Journey />);
    const scrolled = vi.spyOn(window, "scrollBy").mockImplementation(() => {});
    vi.stubGlobal("innerHeight", 800);
    /** The window with the row's top at `row` and the words' at `words`. */
    const at = (row, words) => {
      container.querySelector(".jpanels").getBoundingClientRect = () => ({ top: words });
      for (const item of JOURNEY) tab(item).getBoundingClientRect = () => ({ top: row });
      scrolled.mockClear();
      fireEvent.click(tab(byId("zipnom")));
      return scrolled.mock.calls;
    };
    try {
      expect(at(300, 900)).toEqual([[{ top: 204 }]]); // up to under the top bar, and no further
      expect(at(700, 900)).toEqual([[{ top: 420 }]]); // room to spare: the words come to 60% of the way down
      expect(at(300, 480)).toEqual([]); // in view already
      expect(at(100, 900)).toEqual([]); // the row is at the top: no room
    } finally {
      vi.unstubAllGlobals();
      scrolled.mockRestore();
    }
  });

  it("moves with the arrow keys, Home and End, one stop for the Tab key", () => {
    render(<Journey />);
    const press = (key) => fireEvent.keyDown(document.activeElement, { key });
    act(() => tab(byId("filesure")).focus());
    press("ArrowDown");
    const under = JOURNEY[JOURNEY.indexOf(byId("filesure")) + 1];
    expect(tab(under)).toHaveFocus();
    expect(shown()).toEqual([under.id]);
    press("Home");
    expect(shown()).toEqual([JOURNEY[0].id]);
    press("ArrowUp"); // round to the last
    expect(tab(JOURNEY.at(-1))).toHaveFocus();
    press("ArrowDown");
    press("End");
    expect(shown()).toEqual([JOURNEY.at(-1).id]);
    fireEvent.keyDown(document.activeElement, { key: "Home", ctrlKey: true }); // the browser's: to the top of the page
    fireEvent.keyDown(document.activeElement, { key: "ArrowUp", metaKey: true });
    expect(shown()).toEqual([JOURNEY.at(-1).id]);
    expect(screen.getAllByRole("tab").filter((t) => t.tabIndex === 0)).toHaveLength(1);
  });

  it("gives the Tab key a stop in the one shown when it holds only words, and never in one that's closed", () => {
    render(<Journey />);
    const stops = () => JOURNEY.filter((item) => panel(item).tabIndex === 0).map((item) => item.id);
    for (const item of JOURNEY) {
      fireEvent.click(document.getElementById(`jtab-${item.id}`));
      expect(shown()).toEqual([item.id]);
      const inside = panel(item).querySelector("a, summary, button"); // a stop already
      expect(stops()).toEqual(inside ? [] : [item.id]);
    }
    expect(stops()).toEqual([JOURNEY.at(-1).id]); // the last one holds only words, so the loop has seen both kinds
  });

  it("keeps every line in the page, whichever is open", () => {
    render(<Journey />);
    for (const item of JOURNEY) {
      const text = panel(item).textContent;
      for (const r of item.roles ?? []) expect(text).toContain(r.summary);
      for (const [area, points] of setsOf(item).flat()) for (const line of [area, ...points]) expect(text).toContain(line);
      // The resume's own short points, where there's nothing fuller to show
      if (!item.highlights) for (const point of item.points) expect(text).toContain(point);
    }
  });

  it("opens the latest role's first part, and folds the others under their names", () => {
    render(<Journey />);
    for (const item of JOURNEY) {
      const sets = setsOf(item);
      const lines = [...panel(item).querySelectorAll("details")];
      expect(lines.map((d) => d.querySelector(".jarea-name").textContent)).toEqual(sets.flat().map(([area]) => area));
      expect(lines.map((d) => d.open)).toEqual(sets.flatMap((groups, i) => groups.map((_, j) => i === 0 && j === 0)));
    }
    const mobile = screen.getByText("Mobile app", { selector: ".jarea-name" }).closest("details");
    fireEvent.click(mobile.querySelector("summary"));
    expect(mobile.open).toBe(true);
  });

  it("lets the browser's find look in the ones not open, and opens the one it finds", () => {
    render(<Journey />);
    const hidden = JOURNEY.filter((item) => item.id !== "filesure");
    for (const item of hidden) expect(panel(item)).toHaveAttribute("hidden", "until-found");
    const line = within(panel(byId("tutedude"))).getByText(/Mentored 25,000\+ learners in MERN/);
    act(() => void line.dispatchEvent(new Event("beforematch", { bubbles: true })));
    expect(shown()).toEqual(["tutedude"]);
    expect(panel(byId("filesure"))).toHaveAttribute("hidden", "until-found");
  });

  it("pre-rendered, has them all, with one open, and the find can look in the rest at once", () => {
    // As the build writes it (src/entry-server.jsx), before React starts
    document.body.innerHTML = renderPage();
    expect(shown()).toEqual(["filesure"]);
    for (const item of JOURNEY) if (item.id !== "filesure") expect(panel(item)).toHaveAttribute("hidden", "until-found");
    expect(document.body).toHaveTextContent("Bachelor of Arts");
    document.body.innerHTML = "";
  });

  it("takes over a page where a link had already opened a row: that one is picked, alone", async () => {
    const box = document.createElement("div");
    document.body.append(box);
    box.innerHTML = renderToString(<Journey />);
    panel(byId("tutedude")).removeAttribute("hidden"); // the browser, following #:~:text=
    const root = await act(async () => hydrateRoot(box, <Journey />));
    expect(shown()).toEqual(["tutedude"]);
    expect(tab(byId("tutedude"))).toHaveAttribute("aria-selected", "true");
    act(() => root.unmount());
    box.remove();
  });
});
