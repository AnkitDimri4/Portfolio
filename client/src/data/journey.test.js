// The timeline's rows (profile.js, JOURNEY) are named by employer in the page's ids, which must each be one
// row's: with an employer I left and came back to, and a name with more in it than letters. And how long a
// job still going has been, which the build decides (hydration.test.jsx says why).
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import DATA from "./resume-data.js";

const role = (start, end) => ({ title: "Engineer", type: "Full-time", start, end, points: ["Built it."] });
const with_ = async (EXPERIENCE) => {
  vi.doMock("./resume-data.js", () => ({ default: { ...DATA, EXPERIENCE } }));
  return (await import("./profile")).JOURNEY;
};
beforeEach(() => vi.resetModules());
afterEach(() => vi.unstubAllEnvs());

it("gives each row an id of its own, the first stint keeping the employer's name", async () => {
  const fileSure = DATA.EXPERIENCE.find((job) => job.short === "FileSure"); // the page is about it: it's always there
  const journey = await with_([
    { org: "Acme & Sons (India) Ltd", location: "Remote", roles: [role("Mar 2027", "Present")] },
    fileSure,
    { org: "Tutedude", location: "Remote", roles: [role("Feb 2025", "Mar 2026")] },
    { org: "Acme & Sons (India) Ltd", location: "Remote", roles: [role("Jan 2024", "Dec 2024")] },
    { org: "Tutedude", location: "Remote", roles: [role("Feb 2023", "Mar 2024")] },
  ]);
  const ids = journey.map((item) => item.id);
  expect(ids.slice(0, 5)).toEqual(["acme-sons-india-ltd", "filesure", "tutedude", "acme-sons-india-ltd-2", "tutedude-2"]);
  expect(new Set(ids).size).toBe(ids.length);
});

it("keeps today's rows' ids, which the keyboard's See it goes to", async () => {
  const journey = await with_(DATA.EXPERIENCE);
  for (const item of journey) expect(item.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(journey.map((item) => item.id)).toEqual(expect.arrayContaining(["zipnom", "filesure", "tutedude", "machine-learning", "web-mobile"]));
});

it("counts a job still going to the month the site was built in, and one yet to start as its first month", async () => {
  vi.stubEnv("VITE_BUILT", "Dec 2026");
  const { monthsOf } = await import("./profile");
  const until = (start, end) => monthsOf({ roles: [role(start, end)] });
  expect(until("Nov 2026", "Present")).toHaveLength(2);
  expect(until("Jan 2027", "Present")).toEqual([2027 * 12]);
  expect(until("Feb 2023", "Mar 2026")).toHaveLength(38); // one that ended isn't changed by it
});
