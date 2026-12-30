import { describe, expect, it } from "vitest";
import { callStretches, inCallHours, minutesAhead, sayGap, sayHours, sayTime } from "./callTimes";

const zone = (offset) => ({ getTimezoneOffset: () => offset }); // as a browser says it: minutes behind UTC
const IN = 0, UTC = 330, NEW_YORK = 330 + 300, SYDNEY = 330 - 660;

describe("my time and the visitor's", () => {
  it("says how far apart we are, either way", () => {
    expect(minutesAhead(zone(-330))).toBe(IN);
    expect(minutesAhead(zone(0))).toBe(UTC);
    expect(minutesAhead(zone(300))).toBe(NEW_YORK);
    expect(minutesAhead(zone(-660))).toBe(SYDNEY);
    expect(sayGap(IN)).toBe("Same time as yours");
    expect(sayGap(UTC)).toBe("I'm 5 h 30 min ahead of you");
    expect(sayGap(60)).toBe("I'm 1 h ahead of you");
    expect(sayGap(SYDNEY)).toBe("I'm 5 h 30 min behind you");
    expect(sayGap(-15)).toBe("I'm 15 min behind you"); // Nepal
  });

  it("puts my call hours on their clock", () => {
    expect(sayHours(IN)).toBe("10:00 AM – 11:00 PM");
    expect(sayHours(UTC)).toBe("4:30 AM – 5:30 PM");
    expect(sayHours(NEW_YORK)).toBe("11:30 PM – 12:30 PM"); // from the night before
    expect(sayTime(0)).toBe("12:00 AM");
    expect(sayTime(12 * 60)).toBe("12:00 PM");
  });

  it("draws them over their day, one that passes midnight as two, and always the same twelve hours", () => {
    expect(callStretches(IN)).toEqual([[600, 780], [840, 1380]]);
    expect(callStretches(UTC)).toEqual([[270, 450], [510, 1050]]);
    expect(callStretches(NEW_YORK)).toEqual([[0, 150], [210, 750], [1410, 1440]]);
    for (let ahead = -510; ahead <= 1050; ahead += 15) {
      const parts = callStretches(ahead);
      expect(parts.reduce((sum, [from, to]) => sum + to - from, 0)).toBe(12 * 60);
      for (const [from, to] of parts) expect(from >= 0 && to <= 1440 && from < to, `${ahead}: ${from}-${to}`).toBe(true);
    }
  });

  it("knows when I'm in them: weekdays in India, whatever day it is for them", () => {
    const at = (india) => inCallHours(new Date(`${india}:00+05:30`));
    expect(at("2026-12-30T10:00")).toBe(true); // a Wednesday
    expect(at("2026-12-30T09:59")).toBe(false);
    expect(at("2026-12-30T13:30")).toBe(false); // lunch
    expect(at("2026-12-30T22:59")).toBe(true);
    expect(at("2026-12-30T23:00")).toBe(false);
    expect(at("2027-01-02T11:00")).toBe(false); // Saturday
    expect(at("2027-01-03T11:00")).toBe(false); // Sunday
    expect(at("2027-01-04T11:00")).toBe(true); // Monday
  });
});
