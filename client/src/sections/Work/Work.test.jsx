import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PROJECTS } from "../../data/profile";
import Work from "./Work";

const rowOf = (title) => screen.getAllByRole("heading", { level: 3, name: title })[0].closest("article");

describe("the Work section", () => {
  it("shows my work at FileSure, then this site with its activity, as the first two rows", () => {
    render(<Work />);
    const titles = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(titles.slice(0, 2)).toEqual(["FileSure", "This Portfolio"]);

    const site = rowOf("This Portfolio");
    expect(within(site).getByText("02")).toBeInTheDocument();
    expect(within(site).getByText("GitHub activity on this site")).toBeInTheDocument();
    expect(within(site).getByText("Lighthouse, mobile · desktop")).toBeInTheDocument();
    expect(within(site).queryByRole("tablist")).not.toBeInTheDocument(); // the activity card, not a demo
    expect(within(site).getByRole("link", { name: /source/i })).toHaveAttribute("href", "https://github.com/AnkitDimri4/Portfolio");
    expect(rowOf("FileSure")).toHaveTextContent("GitHub activity at FileSure");
  });

  it("opens this site's Before & after: the two designs at the same size, a divider to move, and the redesign's numbers", async () => {
    render(<Work />);
    const site = rowOf("This Portfolio");
    fireEvent.click(within(site).getByRole("button", { name: "Before & after" }));
    const dialog = await screen.findByRole("dialog", { name: "Before and after" });
    const [before, after] = within(dialog).getAllByRole("img");
    expect(before).toHaveAccessibleName(/^The previous design/);
    expect(after).toHaveAccessibleName(/^The new design/);
    for (const img of [before, after]) expect([img.getAttribute("width"), img.getAttribute("height")]).toEqual(["1600", "843"]); // no shift as they load

    // The divider starts in the middle; moving it shows less or more of the new design
    const divider = within(dialog).getByRole("slider", { name: /Compare the designs/ });
    expect(divider).toHaveValue("50");
    expect(divider).toHaveAttribute("aria-valuetext", "50% of the new design showing");
    fireEvent.change(divider, { target: { value: "20" } });
    expect(divider).toHaveAttribute("aria-valuetext", "80% of the new design showing");
    expect(dialog.querySelector(".redesign-compare").style.getPropertyValue("--split")).toBe("20%");

    // The numbers, as the README's Performance table has them
    const numbers = within(dialog).getByRole("list", { name: "The numbers, before and after" });
    expect(within(numbers).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "Performance on a phone66→to~90",
      "Accessibility76→to100",
      "Largest paint on a phone6.4 s→to~2.9 s",
      "Page weight1,918 kB→to~250 kB",
      "Requests50→to15",
    ]);

    // Close puts it away
    fireEvent.click(within(dialog).getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog", { name: "Before and after" })).not.toBeInTheDocument();
  });

  it("keeps this site out of my own projects, which are numbered after it", () => {
    render(<Work />);
    const tabs = within(screen.getByRole("tablist", { name: "My own projects" })).getAllByRole("tab");
    expect(tabs.map((t) => t.querySelector(".ptab-name").textContent)).toEqual(["English Coach", "Interview Prep", "Local Shop", "HCP CRM", "RN-Wallet", "Todo", "QuickCart"]);
    expect(tabs.map((t) => t.querySelector(".ptab-num").textContent)).toEqual(["03", "04", "05", "06", "07", "08", "09"]);
    expect(screen.getByText("7 projects · pick one")).toBeInTheDocument();
  });

  it("has QuickCart's and the CRM's Live buttons at once, also while the API that knows GitHub's address is asleep", () => {
    render(<Work />);
    expect(within(rowOf("QuickCart")).getByRole("link", { name: /Live/ })).toHaveAttribute("href", "https://quickcart-mern.vercel.app/");
    expect(within(rowOf("AI-first HCP CRM")).getByRole("link", { name: /Live/ })).toHaveAttribute("href", "https://ai-first-hcp-interaction-crm.vercel.app/");
  });

  it("hides the Live button of a demo that's down (demoDown), which a free server can be for weeks", async () => {
    vi.resetModules();
    vi.doMock("../../data/profile", async (original) => {
      const real = await original();
      return { ...real, PROJECTS: real.PROJECTS.map((p) => (p.title === "AI-first HCP CRM" ? { ...p, demoDown: true } : p)) };
    });
    try {
      const { default: FreshWork } = await import("./Work");
      render(<FreshWork />);
      expect(within(rowOf("AI-first HCP CRM")).getByRole("link", { name: /Source/ })).toBeInTheDocument();
      expect(within(rowOf("AI-first HCP CRM")).queryByRole("link", { name: /Live/ })).not.toBeInTheDocument();
    } finally {
      vi.doUnmock("../../data/profile");
    }
  });

  it("shows the AI CRM agent with its diagram (said to be one) and its source", () => {
    render(<Work />);
    const crm = rowOf("AI-first HCP CRM");
    expect(within(crm).getByRole("img", { name: /^Diagram of the AI-first HCP CRM/ })).toBeInTheDocument();
    expect(within(crm).getByRole("link", { name: /Source/ })).toHaveAttribute("href", "https://github.com/AnkitDimri4/ai-first-hcp-interaction-crm");
  });

  it("links a project's own live demo, at GitHub's address for it, and never this site as if it were one", async () => {
    // RN-Wallet and Todo name this site as theirs on GitHub, which made a Live button that led back here
    const here = "https://portfolio-nine-orcin-33.vercel.app";
    const homepages = { "Portfolio": `${here}/`, "RN-WALLET": `${here}/`, "TODO-RN": here, "quickcart-mern": "https://quickcart-mern.vercel.app/", "ai-first-hcp-interaction-crm": "https://crm.example/" };
    const repo = (name) => ({ name, description: `${name}.`, url: `https://github.com/AnkitDimri4/${name}`, homepage: homepages[name], language: "Python", stars: 1, forks: 0, pushedAt: "2026-11-01T00:00:00Z", commits: 3 });
    vi.resetModules();
    const api = await import("../../lib/api");
    api.setSnapshot({ "/api/v1/portfolio/github": { status: "success", repos: Object.keys(homepages).map(repo) } });
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {}))); // no live answer: the snapshot stays
    try {
      const { default: FreshWork } = await import("./Work");
      render(<FreshWork />);
      expect(within(rowOf("AI-first HCP CRM")).getByRole("link", { name: /Live/ })).toHaveAttribute("href", "https://crm.example/");
      for (const title of ["RN-Wallet", "Todo — Expo × Convex"]) {
        expect(within(rowOf(title)).getByText(/3 commits/)).toBeInTheDocument(); // GitHub's data is in
        expect(within(rowOf(title)).queryByRole("link", { name: /Live/ })).not.toBeInTheDocument();
      }
      expect(within(rowOf("QuickCart")).getByRole("link", { name: /Live/ })).toHaveAttribute("href", "https://quickcart-mern.vercel.app/");
      // Its back office has a door of its own, beside the Live button and not instead of it
      expect(within(rowOf("QuickCart")).getByRole("link", { name: /Back office/ })).toHaveAttribute("href", "https://quickcart-mern.vercel.app/look-around");
      expect(within(rowOf("This Portfolio")).getByRole("link", { name: /Live/ })).toHaveAttribute("href", `${here}/`);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("shows only the picked repos under More on GitHub, in their order, the neural network in the resume's words", async () => {
    // As GitHub lists them, newest push first: the README, an assignment, practice and notes among them
    const repo = (name, description = `${name}.`) => ({ name, description, url: `https://github.com/AnkitDimri4/${name}`, homepage: null, language: "Python", stars: 1, forks: 0, pushedAt: "2026-11-01T00:00:00Z", commits: 3 });
    const names = ["jollyrx-masked-rfq-catalog", "AnkitDimri4", "mini-laundry-order-management-qdc", "elementum-figma-to-react", "binance-futures-testnet-bot", "LeetCode2024-25DCC", "Machine_Learning_Notes_and_Projects", "DataScience_Project"];
    vi.resetModules();
    const api = await import("../../lib/api");
    api.setSnapshot({ "/api/v1/portfolio/github": { status: "success", repos: names.map((n) => repo(n)) } });
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {}))); // no live answer: the snapshot stays
    try {
      const { default: Fresh } = await import("./Work");
      render(<Fresh />);
      const more = document.querySelector(".more");
      expect([...more.querySelectorAll(".repo-name")].map((h) => h.textContent)).toEqual(["JollyRx: masked RFQ catalog", "Neural network from scratch", "binance futures testnet bot", "elementum figma to react"]);
      expect(more).toHaveTextContent("30–5–3 NumPy network trained with backpropagation");
      expect(more).not.toHaveTextContent(/LeetCode|Notes|laundry|AnkitDimri4/);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("plays the English coach's narrated demo in its card, from the site itself, over a still of its page", () => {
    const coach = PROJECTS.find((p) => p.repo === "english-coach");
    expect(coach.videos).toEqual([
      {
        src: expect.stringMatching(/assets\/video\/english-coach-demo\.mp4$/),
        label: "Demo",
        poster: expect.stringMatching(/assets\/img\/projects\/english-coach\.webp$/),
      },
    ]);
    expect(coach.links).toEqual([{ label: "Demo video", play: true }]);
    expect(JSON.stringify(coach)).not.toContain("drive.google.com"); // the site plays its own copy
  });

  it("shows how much work went into the English coach: its commits and pull requests, counted from git", () => {
    const { commits, pullRequests, updated } = PROJECTS.find((p) => p.repo === "english-coach").counts;
    expect(Number.isInteger(commits) && commits > 0).toBe(true);
    expect(Number.isInteger(pullRequests) && pullRequests > 0).toBe(true);
    expect(updated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    render(<Work />);
    const panel = screen.getAllByRole("tabpanel", { hidden: true }).find((p) => p.id === "ppanel-english-coach");
    const stats = panel.querySelector(".project-stats");
    expect(stats).toHaveTextContent(`${commits} commits`);
    expect(stats).toHaveTextContent(`${pullRequests} pull requests`);
    expect(stats).toHaveTextContent(/Updated [A-Z][a-z]{2} \d{4}/);
  });

  describe("picking another of my own projects", () => {
    const animate = HTMLElement.prototype.animate;
    const media = window.matchMedia;
    afterEach(() => {
      HTMLElement.prototype.animate = animate;
      window.matchMedia = media;
    });
    const pick = (name) => fireEvent.click(within(screen.getByRole("tablist", { name: "My own projects" })).getByRole("tab", { name }));
    const panel = (id) => screen.getAllByRole("tabpanel", { hidden: true }).find((p) => p.id === id);

    it("grows a glass circle from the tab, flies the name to its title (turning into it) and brings the project in, in one motion", () => {
      // jsdom draws nothing: the animations are recorded, and the last finished by hand
      const runs = [];
      HTMLElement.prototype.animate = function animate(keyframes, timing) {
        const run = { el: this, keyframes, timing, onfinish: null, cancel: vi.fn(), finish: () => run.onfinish?.() };
        runs.push(run);
        return run;
      };
      render(<Work />);
      pick(/Todo/);
      const coach = panel("ppanel-english-coach");
      const todo = panel("ppanel-TODO-RN");

      // On its way: the project going still drawn (not read out) as it dissolves; the one coming in over the glass
      expect(coach).not.toHaveClass("is-off");
      expect(coach).toHaveAttribute("aria-hidden", "true");
      expect(todo).toHaveClass("is-arriving");
      expect(todo).not.toHaveAttribute("aria-hidden");
      const circle = document.querySelector(".ptabs-glass-circle");
      expect(runs.find((r) => r.el === circle && r.keyframes.transform).keyframes.transform).toEqual([expect.stringMatching(/^scale\(/), "scale(1)"]);
      expect(runs.find((r) => r.el === coach).keyframes.opacity).toEqual([1, 0]);
      // The tab's name flies to the title, turning into it on the way; the words only move, never fade out
      const flyer = document.querySelector(".ptabs-flyer");
      const [asName, asTitle] = flyer.children;
      expect(asName).toHaveTextContent(/^Todo$/);
      expect(asTitle).toHaveTextContent("Todo — Expo × Convex");
      expect(runs.find((r) => r.el === flyer).keyframes).toEqual({ transform: [expect.stringMatching(/^translate\(/), "none"] });
      expect(runs.some((r) => r.keyframes.height)).toBe(false); // nothing below moves: the panel keeps its height

      // Done when the glass has melted
      act(() => runs.find((r) => r.el === circle && r.keyframes.opacity).finish());
      expect(coach).toHaveClass("is-off");
      expect(todo).not.toHaveClass("is-arriving");
      expect(document.querySelector(".ptabs-glass")).toBeNull();
      expect(document.querySelector(".ptabs-flyer")).toBeNull();
      // Nothing stays held: the coach's fade is cleared, so it isn't empty when it's picked again
      expect(runs.find((r) => r.el === coach).cancel).toHaveBeenCalled();
    });

    it("changes the panel at once when less motion is asked for", () => {
      window.matchMedia = (query) => ({ matches: query.includes("reduce"), media: query, addEventListener() {}, removeEventListener() {} });
      HTMLElement.prototype.animate = vi.fn();
      render(<Work />);
      pick(/Todo/);
      expect(panel("ppanel-english-coach")).toHaveClass("is-off");
      expect(panel("ppanel-TODO-RN")).not.toHaveClass("is-off");
      expect(HTMLElement.prototype.animate).not.toHaveBeenCalled();
    });
  });

  describe("the demo videos", () => {
    const Observer = globalThis.IntersectionObserver;
    afterEach(() => {
      globalThis.IntersectionObserver = Observer;
      vi.resetModules();
    });

    it("each has a still of its own, shown until it plays (an iPhone draws nothing before that)", () => {
      const videos = PROJECTS.flatMap((p) => p.videos ?? []);
      expect(videos.length).toBeGreaterThan(0);
      for (const v of videos) expect(v.poster).toMatch(/assets\/img\/projects\/[a-z0-9-]+\.webp/);
      expect(new Set(videos.map((v) => v.poster)).size).toBe(videos.length);
    });

    it("puts the chosen demo's still on its video", async () => {
      // The video mounts once its card nears the window: an observer that says so at once, and a fresh
      // copy of the page so the one the other tests made (which never says) isn't reused
      globalThis.IntersectionObserver = class {
        constructor(callback) {
          this.callback = callback;
        }
        observe(target) {
          this.callback([{ isIntersecting: true, target }]);
        }
        unobserve() {}
        disconnect() {}
      };
      vi.resetModules();
      const { default: FreshWork } = await import("./Work");
      render(<FreshWork />);
      const wallet = PROJECTS.find((p) => p.title === "RN-Wallet");
      const media = rowOf("RN-Wallet").querySelector(".project-media");
      expect(media.querySelector("video")).toHaveAttribute("poster", wallet.videos[0].poster);
      fireEvent.click(within(media).getByRole("tab", { name: /Transactions/ }));
      expect(media.querySelector("video")).toHaveAttribute("poster", wallet.videos[1].poster);
    });

    it("plays the English coach's demo from its Demo video button too", async () => {
      globalThis.IntersectionObserver = class {
        constructor(callback) {
          this.callback = callback;
        }
        observe(target) {
          this.callback([{ isIntersecting: true, target }]);
        }
        unobserve() {}
        disconnect() {}
      };
      vi.resetModules();
      const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function play() {
        this.dispatchEvent(new Event("play"));
        return Promise.resolve();
      });
      const { default: FreshWork } = await import("./Work");
      const { container } = render(<FreshWork />);
      const panel = container.querySelector("#ppanel-english-coach");
      expect(panel.querySelector("video").getAttribute("src")).toMatch(/english-coach-demo\.mp4$/);
      fireEvent.click(within(panel).getByRole("button", { name: "Demo video" }));
      expect(play).toHaveBeenCalledTimes(1);
      expect(within(panel).getByRole("button", { name: "Pause" })).toBeInTheDocument();
      play.mockRestore();
    });
  });
});
