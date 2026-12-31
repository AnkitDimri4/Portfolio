// My time and the visitor's: how far apart we are, and my call hours on their clock. Plain sums, no I/O.
//
// India has no daylight saving, so it's 5 h 30 min ahead of UTC all year; the visitor's own offset is asked
// of their browser at the moment in question, so their clocks changing is followed.

export const INDIA = 330; // minutes ahead of UTC
const DAY = 24 * 60;

// When I usually take calls, in India: weekdays, in minutes after midnight, with an hour for lunch. The same
// hours the scheduler offers (backend/lib/schedule.js); a test there fails if one changes without the other.
export const CALL_HOURS = [
  [10 * 60, 13 * 60],
  [14 * 60, 23 * 60],
];

/** How many minutes my clock is ahead of the visitor's (behind: less than 0). */
export const minutesAhead = (now = new Date()) => INDIA + now.getTimezoneOffset();

const wrap = (minutes) => ((minutes % DAY) + DAY) % DAY;

/** "I'm 3 h 30 min ahead of you", as one would say it. */
export const sayGap = (ahead) => {
  if (ahead === 0) return "Same time as yours";
  const by = Math.abs(ahead);
  const hours = [Math.floor(by / 60) && `${Math.floor(by / 60)} h`, by % 60 && `${by % 60} min`].filter(Boolean).join(" ");
  return `I'm ${hours} ${ahead > 0 ? "ahead of" : "behind"} you`;
};

/** 570 → "9:30 AM" */
export const sayTime = (minutes) => {
  const at = wrap(minutes);
  const hour = Math.floor(at / 60);
  return `${hour % 12 || 12}:${String(at % 60).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
};

/** My call hours on a clock `ahead` minutes behind mine: from the first call to the last one's end. */
export const sayHours = (ahead) => `${sayTime(CALL_HOURS[0][0] - ahead)} – ${sayTime(CALL_HOURS.at(-1)[1] - ahead)}`;

/** The same hours as parts of that clock's day, midnight to midnight: a stretch that passes midnight is two. */
export const callStretches = (ahead) =>
  CALL_HOURS.flatMap(([open, close]) => {
    const from = wrap(open - ahead);
    const to = from + close - open;
    return to <= DAY ? [[from, to]] : [[from, DAY], [0, to - DAY]];
  }).sort((a, b) => a[0] - b[0]);

/** Whether it's a weekday in India, inside my call hours. */
export const inCallHours = (now = new Date()) => {
  const india = new Date(now.getTime() + INDIA * 60_000);
  const minute = india.getUTCHours() * 60 + india.getUTCMinutes();
  const weekday = india.getUTCDay() % 6 !== 0;
  return weekday && CALL_HOURS.some(([open, close]) => minute >= open && minute < close);
};

/** Minutes since midnight on the visitor's own clock. */
export const minuteOfDay = (now = new Date()) => now.getHours() * 60 + now.getMinutes();
