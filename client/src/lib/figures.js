// Numbers, months and the time in India, in the words Intl and toLocaleString("en-US") would use, from plain
// sums. A browser loads its language and time-zone tables the first time a page asks for either, and nothing
// can break that one call up: on a slow phone it held the home page for 50 to 100 ms as it started. So nothing
// the home page shows first may use them (figures.test.jsx). Schedule a call does, for every zone there is,
// but only once it opens.
import { INDIA } from "./callTimes";

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** 25000 → "25,000". Whole numbers, unless told how many `decimals` to show: (1234.5, 2) → "1,234.50". */
export const num = (n, decimals = 0) => {
  const [whole, part] = n.toFixed(decimals).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+$)/g, ",");
  return part ? `${grouped}.${part}` : grouped;
};

// The moment as a Date whose UTC parts read as India's clock and calendar do
const inIndia = (at) => new Date(new Date(at).getTime() + INDIA * 60_000);

/** The month it was in India: "2026-12-31T20:00:00Z" → "Jan 2027". The same in the build as in any browser. */
export const monthYear = (at) => {
  const day = inIndia(at);
  return `${MONTHS[day.getUTCMonth()]} ${day.getUTCFullYear()}`;
};

/** The time in India: "02:19 PM", with AM and PM in capitals, as Schedule a call writes its times. */
export const clock = (at = new Date()) => {
  const now = inIndia(at);
  const hour = now.getUTCHours();
  const two = (n) => String(n).padStart(2, "0");
  return `${two(hour % 12 || 12)}:${two(now.getUTCMinutes())} ${hour < 12 ? "AM" : "PM"}`;
};
