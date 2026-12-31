import { useEffect, useState } from "react";
import { clock } from "../lib/figures";

/** Live clock in Ankit's timezone (IST), 12-hour format. */
const LocalTime = () => {
  // Filled in after mount: the pre-rendered HTML is built ahead of time, so a time in it would be stale.
  const [time, setTime] = useState(null);
  useEffect(() => {
    setTime(clock());
    const id = setInterval(() => setTime(clock()), 15000);
    return () => clearInterval(id);
  }, []);
  return <time>{time ?? "--:-- --"} IST</time>;
};

export default LocalTime;
