// useApi with the page's snapshot: the API's answers when the page was built (scripts/prerender.js)
import { act, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setSnapshot, snapshotScript, useApi } from "./api";
import { PageAwake, sleepAgain } from "./awake";

const Show = ({ path }) => {
  const { data, error } = useApi(path);
  return <p>{error ? "error" : data ? data.n : "loading"}</p>;
};
/** The whole page taken over, as App.jsx ends it. */
const Page = ({ path }) => (
  <>
    <Show path={path} />
    <PageAwake />
  </>
);
const answer = (body, status = 200) => vi.stubGlobal("fetch", vi.fn(async () => ({ ok: status < 400, status, json: async () => body })));

afterEach(() => {
  setSnapshot({});
  sleepAgain();
  vi.unstubAllGlobals();
});

// Each test asks for a path of its own: answers are shared for the whole page load (fetchJSON).
describe("useApi with the page's snapshot", () => {
  it("starts from the snapshot, then shows the live answer", async () => {
    setSnapshot({ "/a": { n: "from the build" } });
    answer({ n: "live" });
    render(<Page path="/a" />);
    expect(screen.getByText("from the build")).toBeInTheDocument();
    expect(await screen.findByText("live")).toBeInTheDocument();
  });

  it("keeps the snapshot when the API can't answer: older numbers rather than none", async () => {
    setSnapshot({ "/b": { n: "from the build" } });
    answer({ message: "Not found" }, 404);
    render(<Page path="/b" />);
    await waitFor(() => expect(fetch).toHaveBeenCalled());
    await act(async () => {});
    expect(screen.getByText("from the build")).toBeInTheDocument();
  });

  it("without a snapshot, waits for the API as before", async () => {
    answer({ message: "Not found" }, 404);
    render(<Show path="/c" />);
    expect(screen.getByText("loading")).toBeInTheDocument();
    expect(await screen.findByText("error")).toBeInTheDocument();
  });

  // Lighthouse counts in the largest paint whatever finished loading before the paint it saw. On GitHub's
  // machine that paint often comes a second or two late, so the API's answers, from another address, were
  // counted in it (#232)
  it("with the snapshot showing, asks the API only once the page is awake, and after its first frame and a quiet moment", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const frames = [];
    vi.stubGlobal("requestAnimationFrame", vi.fn((cb) => frames.push(cb)));
    try {
      setSnapshot({ "/d": { n: "from the build" } });
      answer({ n: "live" });
      const { rerender } = render(<Show path="/d" />);
      act(() => vi.runAllTimers());
      expect(requestAnimationFrame).not.toHaveBeenCalled(); // parts of the page are still asleep

      rerender(<><Show path="/d" /><PageAwake /></>);
      act(() => vi.runAllTimers());
      expect(fetch).not.toHaveBeenCalled(); // no frame drawn yet

      act(() => frames.splice(0).forEach((cb) => cb(0)));
      expect(fetch).not.toHaveBeenCalled();
      act(() => vi.runAllTimers()); // jsdom has no requestIdleCallback: 300 ms stands in for it
      await act(async () => {}); // the API's image arriving
      expect(fetch).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it("without a snapshot, asks the API at once", async () => {
    answer({ n: "live" });
    render(<Show path="/e" />);
    await act(async () => {});
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});

// Render sometimes refuses to wake the sleeping API (429): a refused fetch left errors in the console that no
// code can prevent, and a refused image leaves none, so the page knocks with one first (#382)
describe("knocking on the API", () => {
  let useFreshApi;
  let knocks;
  beforeEach(async () => {
    vi.resetModules(); // a page load of its own: the API is knocked on once in each
    ({ useApi: useFreshApi } = await import("./api"));
    knocks = [];
    vi.stubGlobal("Image", class { constructor() { knocks.push(this); } });
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  });
  afterEach(() => vi.useRealTimers());
  const Fresh = ({ path }) => {
    const { data, error } = useFreshApi(path);
    return <p>{error ? "error" : data ? data.n : "loading"}</p>;
  };
  const after = (ms) => act(async () => vi.advanceTimersByTime(ms));

  it("asks for nothing until the API's image has arrived, and knocks once for the whole page", async () => {
    answer({ n: "live" });
    render(<><Fresh path="/one" /><Fresh path="/two" /></>);
    await after(30_000); // the API waking up
    expect(fetch).not.toHaveBeenCalled();
    expect(knocks.map((image) => image.src)).toEqual([expect.stringMatching(/\/health\.gif$/)]);

    await act(async () => knocks[0].onload());
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(screen.getAllByText("live")).toHaveLength(2);
  });

  it("knocks again after 20 and 40 seconds when it's refused, then gives up, having asked for nothing", async () => {
    answer({ n: "live" });
    render(<Fresh path="/one" />);
    for (const [n, pause] of [[1, 20_000], [2, 40_000]]) {
      await act(async () => knocks.at(-1).onerror());
      await after(pause - 1);
      expect(knocks).toHaveLength(n);
      await after(1);
      expect(knocks).toHaveLength(n + 1);
    }
    expect(screen.getByText("loading")).toBeInTheDocument();
    await act(async () => knocks[2].onerror());
    expect(screen.getByText("error")).toBeInTheDocument(); // with the page's snapshot, its numbers stay instead
    await after(120_000);
    expect(knocks).toHaveLength(3);
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe("snapshotScript", () => {
  it("writes a data block that nothing inside can end, and that reads back as the same answers", () => {
    const answers = { "/a": { description: "</script><script>alert(1)</script><!--", n: 1 } };
    const html = snapshotScript(answers);
    expect(html.startsWith('<script type="application/json" id="api-snapshot">')).toBe(true);
    expect(html.match(/<\/script>/gi)).toHaveLength(1); // its own end, and no other
    expect(html).not.toContain("<!--");
    expect(JSON.parse(html.slice(html.indexOf(">") + 1, html.lastIndexOf("</script>")))).toEqual(answers);
  });
});
