import { useEffect, useState } from "react";
import { FiCalendar } from "react-icons/fi";
import LocalTime from "../LocalTime";
import { bookingEnabled, bookingProps } from "../../lib/booking";
import { callStretches, inCallHours, minuteOfDay, minutesAhead, sayGap, sayHours, sayTime } from "../../lib/callTimes";
import { PROFILE } from "../../data/profile";

const part = (minutes) => `${((minutes / (24 * 60)) * 100).toFixed(2)}%`;

/**
 * My clock and the visitor's side by side, how far apart they are, and my call hours laid over their day,
 * with a line where they are in it: when to call me, without counting hours. Theirs is known only in their
 * browser, so the pre-rendered page keeps its places with blanks of the same size.
 */
const CallTimes = () => {
  const [now, setNow] = useState(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);

  const ahead = now ? minutesAhead(now) : 0;
  const open = now ? inCallHours(now) : false;

  return (
    <div className="call-times">
      <div className="call-clocks">
        <p>
          <span className="label">Me, in {PROFILE.location}</span>
          <strong>
            <LocalTime />
          </strong>
        </p>
        <p>
          <span className="label">You</span>
          <strong>
            <time>{now ? sayTime(minuteOfDay(now)).padStart(8, "0") : "--:-- --"}</time>
          </strong>
        </p>
      </div>

      {/* For the eye: the words under it say the same */}
      <div className="call-day" aria-hidden="true">
        <div className="call-day-track">
          {callStretches(ahead).map(([from, to]) => (
            <span key={from} className="call-day-open" style={{ left: part(from), width: part(to - from) }} />
          ))}
          {now && <span className="call-day-now" style={{ left: part(minuteOfDay(now)) }} />}
        </div>
        <div className="call-day-hours label">
          <span>12 AM</span>
          <span>6 AM</span>
          <span>Noon</span>
          <span>6 PM</span>
          <span>12 AM</span>
        </div>
      </div>

      <p className="call-say">
        {/* India's weekdays: far away, my Monday morning is their Sunday evening */}
        {now ? sayGap(ahead) : "My time is India's"}. I usually take calls on weekdays{ahead !== 0 && " in India"}, <strong>{sayHours(ahead)}</strong>
        {ahead !== 0 && " your time"}
        {open && ": now is good"}.
      </p>
      {bookingEnabled && (
        <button type="button" className="btn btn-sm" {...bookingProps}>
          <FiCalendar size={15} aria-hidden="true" /> Schedule a call
        </button>
      )}
    </div>
  );
};

export default CallTimes;
