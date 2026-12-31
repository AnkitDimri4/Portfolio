// The Stack section is in the page at its full size from the start: every group and tool, each logo's
// place held by a blank of a logo's size. Only the logos and the screen's lines (stackIcons.js) come later,
// as it approaches, so it never changes height: it grew by ~2,200 px on a phone, which left long scrolls
// past it short. Then the keyboard itself: pressing its keys, and lighting them up.
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import Stack from "./Stack";
import { PLACES, STACK, usedAt } from "./stackData";
import { ICONS } from "./stackIcons";

const TOOLS = STACK.flatMap((g) => g.items);
const items = (root) => [...root.querySelectorAll(".stack-items li")];
const logo = (li) => li.querySelector("svg");
const drawn = (root) => root.querySelectorAll(".stack-items svg > *").length;

// The keyboard's markup with each logo's drawing and look left out, its box kept: what decides its size
const layout = (root) => {
  const grid = root.querySelector(".kb").cloneNode(true);
  for (const svg of grid.querySelectorAll(".stack-items svg")) {
    const box = ["width", "height", "aria-hidden"].map((name) => [name, svg.getAttribute(name)]);
    for (const { name } of [...svg.attributes]) svg.removeAttribute(name);
    for (const [name, value] of box) svg.setAttribute(name, value);
    svg.replaceChildren();
  }
  return grid.outerHTML;
};

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

test("pre-rendered, it's at its full size: every group and tool, each logo's place held by a blank 1em square", () => {
  document.body.innerHTML = renderToString(<Stack />);
  expect([...document.querySelectorAll(".stack-group")].map((h) => h.firstChild.textContent)).toEqual(STACK.map((g) => g.group));
  expect(items(document).map((li) => li.textContent)).toEqual(TOOLS);
  for (const li of items(document)) {
    const svg = logo(li);
    expect(svg.tagName, li.textContent).toBe("svg");
    expect(["width", "height", "aria-hidden"].map((name) => svg.getAttribute(name))).toEqual(["1em", "1em", "true"]);
  }
  expect(drawn(document)).toBe(0);
});

test("asks for no logos while the section is far", async () => {
  const { container } = render(<Stack />); // the tests' IntersectionObserver never says "near"
  await new Promise((done) => setTimeout(done, 50));
  expect(items(container)).toHaveLength(TOOLS.length);
  expect(drawn(container)).toBe(0);
});

test("as it comes near, each logo takes its blank's place, the same size, and nothing else in it changes", async () => {
  vi.stubGlobal("IntersectionObserver", undefined); // no observer: near at once
  const { container } = render(<Stack />);
  const before = layout(container);
  expect(drawn(container)).toBe(0);

  await waitFor(() => expect(drawn(container)).toBeGreaterThan(0));
  for (const li of items(container)) {
    const svg = logo(li);
    expect(svg.childElementCount, li.textContent).toBeGreaterThan(0);
    expect([svg.getAttribute("width"), svg.getAttribute("height")]).toEqual(["1em", "1em"]);
  }
  expect(layout(container)).toBe(before);
});

test("every tool has a logo, and every logo is a tool's", () => {
  expect(new Set(TOOLS).size).toBe(TOOLS.length); // names are the logos' keys, and React's
  expect(Object.keys(ICONS).sort()).toEqual([...TOOLS].sort());
  for (const [name, Icon] of Object.entries(ICONS)) expect(typeof Icon, name).toBe("function");
});

test("on a phone, where its groups are a row to swipe, the line under it says where you are; elsewhere it isn't one", () => {
  const media = window.matchMedia;
  try {
    window.matchMedia = (query) => ({ matches: query === "(max-width: 640px)", media: query, addEventListener() {}, removeEventListener() {} });
    const { container } = render(<Stack />);
    // Under it, as under Certificates: where you are in the row (RailFoot), for the eye only
    const foot = container.querySelector(".rail-foot");
    expect(foot).toHaveClass("rail-foot--phone");
    expect(foot).toHaveAttribute("aria-hidden", "true");
    expect(foot).toHaveTextContent(`01 / ${String(STACK.length).padStart(2, "0")}`);
  } finally {
    window.matchMedia = media;
  }
});

describe("the keyboard", () => {
  // By its words, not by role: that search reads the whole page, too slow to do for each of the keys
  const key = (name) => [...document.querySelectorAll("button.key")].find((k) => k.textContent === name);
  const place = (name) => within(screen.getByRole("group", { name: /light up the tools/i })).getByRole("button", { name });
  const says = () => screen.getByRole("status");
  const lit = (root) => [...root.querySelectorAll(".key.is-lit")].map((k) => k.textContent);
  const litPlaces = (root) => [...root.querySelectorAll(".kb-place.is-lit")].map((b) => b.textContent);
  const inOrder = (tools) => TOOLS.filter((t) => tools.includes(t));

  test("starts with FileSure's tools lit, on the pre-rendered page too", () => {
    document.body.innerHTML = renderToString(<Stack />);
    const filesure = PLACES[0];
    expect(lit(document)).toEqual(inOrder(filesure.tools));
    expect(says()).toHaveTextContent(`FileSure ${filesure.tools.length} of ${TOOLS.length} tools`);
    expect(says()).toHaveTextContent("React Native"); // named for a screen reader, which can't see them lit
  });

  test("a place lights its keys, and each group says how many", () => {
    const { container } = render(<Stack />);
    fireEvent.click(place("HCP CRM"));
    expect(lit(container)).toEqual(["React", "Redux", "FastAPI", "PostgreSQL · Neon", "LangGraph"]);
    expect(place("HCP CRM")).toHaveAttribute("aria-pressed", "true");
    expect(place("FileSure")).toHaveAttribute("aria-pressed", "false");
    expect(within(says()).getByRole("link", { name: "See it" })).toHaveAttribute("href", "#work");
    expect([...container.querySelectorAll(".stack-group")].map((h) => h.textContent)).toEqual([
      "Frontend 2 of 13", "Mobile 13", "Backend 1 of 8", "Databases 1 of 5", "AI / ML & Data 1 of 8", "Languages & Tools 12", "Cloud, DevOps & Monitoring 12",
    ]);
  });

  test("a key goes down, says what I did with it, and lights the places that used it", async () => {
    vi.stubGlobal("IntersectionObserver", undefined); // the lines come with the logos
    const { container } = render(<Stack />);
    await waitFor(() => expect(drawn(container)).toBeGreaterThan(0));
    expect(screen.getByRole("button", { name: "Redis · Upstash" })).toBe(key("Redis · Upstash")); // its words are its name
    fireEvent.click(key("Redis · Upstash"));
    expect(key("Redis · Upstash")).toHaveAttribute("aria-pressed", "true");
    expect([...says().querySelectorAll("p")].map((p) => p.textContent.trim())).toEqual(["Redis · Upstash Databases", "RN-Wallet's caching and rate limiting."]);
    expect(lit(container)).toEqual([]);
    expect(litPlaces(container)).toEqual(["Tutedude", "RN-Wallet"]);
    fireEvent.click(key("React"));
    expect(litPlaces(container)).toEqual(PLACES.filter((p) => usedAt("React").includes(p.id)).map((p) => p.name));
    // Firebase, the last key with nothing to show, has Local Shop now: every key lights a place
    fireEvent.click(key("Firebase"));
    expect(litPlaces(container)).toEqual(["Local Shop"]);
    expect(says()).toHaveTextContent("Local Shop: Firestore rules, Cloud Functions, push notifications.");
    expect(says()).not.toHaveTextContent("nothing on this page shows it yet");
  });

  test("is one stop for the Tab key; arrows, Home and End move over it, and a letter goes to its tool", () => {
    render(<Stack />);
    const stops = () => TOOLS.filter((t) => key(t).tabIndex === 0);
    const press = (k, more) => fireEvent.keyDown(document.activeElement, { key: k, ...more });
    expect(stops()).toEqual(["React"]);
    act(() => key("React").focus());
    press("ArrowLeft"); // the first already
    expect(key("React")).toHaveFocus();
    press("ArrowRight");
    expect(key("Next.js")).toHaveFocus();
    expect(stops()).toEqual(["Next.js"]);
    expect(key("Next.js")).toHaveAttribute("aria-pressed", "false"); // moved to, not pressed
    press("End");
    expect(key("Vercel")).toHaveFocus();
    press("ArrowRight");
    expect(key("Vercel")).toHaveFocus();
    press("d"); // round again from the start
    expect(key("Dart")).toHaveFocus();
    expect(key("Dart")).toHaveAttribute("aria-pressed", "true");
    press("D");
    expect(key("Django")).toHaveFocus();
    press("r", { ctrlKey: true }); // the browser's own
    expect(key("Django")).toHaveFocus();
    press("Home");
    expect(key("React")).toHaveFocus();
    act(() => key("Slack").focus()); // put there by a screen reader, not by a key: they go on from it
    press("ArrowRight");
    expect(key("Vitest")).toHaveFocus();
    expect(stops()).toEqual(["Vitest"]);
  });

  test("up and down go to the nearest key in the next line, whatever the lines are", () => {
    render(<Stack />);
    // Three lines drawn: React and Next.js, then the five databases, then Vercel under the last of them
    const at = { React: [0, 0], "Next.js": [100, 0], MongoDB: [0, 60], "PostgreSQL · Neon": [100, 60], ClickHouse: [200, 60], Vercel: [210, 120] };
    for (const tool of TOOLS) {
      const [left, top] = at[tool] ?? [0, -9999];
      key(tool).getBoundingClientRect = () => ({ left, top, width: 80, height: 50 });
    }
    act(() => key("Next.js").focus());
    fireEvent.click(key("Next.js"));
    const press = (k) => fireEvent.keyDown(document.activeElement, { key: k });
    press("ArrowDown");
    expect(key("PostgreSQL · Neon")).toHaveFocus();
    press("ArrowDown");
    expect(key("Vercel")).toHaveFocus();
    press("ArrowDown"); // nothing under it
    expect(key("Vercel")).toHaveFocus();
    press("ArrowUp");
    expect(key("ClickHouse")).toHaveFocus();
  });

  test("See it opens the job's row on the timeline, or the project's tab, and brings it into view", () => {
    const scrolled = vi.fn();
    const was = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function into() {
      scrolled(this.className);
    };
    try {
      render(
        <>
          <div className="jline">
            <button type="button" id="jtab-zipnom">row</button>
          </div>
          <article data-project="TODO-RN" className="card" />
          <Stack />
        </>,
      );
      const row = document.getElementById("jtab-zipnom");
      const picked = vi.fn();
      row.addEventListener("click", picked);
      row.getClientRects = () => [{}]; // drawn
      fireEvent.click(place("ZipNom"));
      expect(fireEvent.click(within(says()).getByRole("link"))).toBe(false); // the link itself is stopped
      expect(picked).toHaveBeenCalledOnce();
      expect(scrolled).toHaveBeenLastCalledWith("jline");
      expect(row).toHaveFocus(); // the Tab key carries on from there
      expect(fireEvent.click(within(says()).getByRole("link"), { ctrlKey: true })).toBe(true); // in a new tab: the browser's own
      expect(picked).toHaveBeenCalledOnce();
      // On a phone there are no tabs: the project's own card
      document.querySelector(".card").getClientRects = () => [{}];
      fireEvent.click(place("Todo"));
      fireEvent.click(within(says()).getByRole("link"));
      expect(scrolled).toHaveBeenLastCalledWith("card");
      // Neither there: the link goes to the section, as it says
      fireEvent.click(place("QuickCart"));
      expect(fireEvent.click(within(says()).getByRole("link"))).toBe(true);
    } finally {
      Element.prototype.scrollIntoView = was;
    }
  });
});
