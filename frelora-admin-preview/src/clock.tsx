// The running clock: New York date and time, like the opening hours on the site. EST in winter, EDT in summer,
// ET if the browser can't tell.
import { useEffect, useState } from "react";

const ZONE = "America/New_York";
const format = new Intl.DateTimeFormat("en-US", { timeZone: ZONE, weekday: "short", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", second: "2-digit", timeZoneName: "short" });

const short = new Intl.DateTimeFormat("en-US", { timeZone: ZONE, month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" });
/** A saved moment in New York time, like "Dec 31, 2026, 4:05 a.m. EST". */
export const when = (at: string) => short.format(new Date(at)).replace("AM", "a.m.").replace("PM", "p.m.");

export function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let timer = 0;
    // Each tick is aimed at the next full second, so the clock doesn't skip one.
    const tick = () => { setNow(new Date()); timer = window.setTimeout(tick, 1000 - (Date.now() % 1000)); };
    tick();
    return () => clearTimeout(timer);
  }, []);
  const part = Object.fromEntries(format.formatToParts(now).map((p) => [p.type, p.value]));
  const zone = /^E[SD]T$/.test(part.timeZoneName) ? part.timeZoneName : "ET";
  return (
    <time className="clock" dateTime={now.toISOString().slice(0, 19) + "Z"}>
      <b>{part.hour}:{part.minute}:{part.second} {part.dayPeriod === "AM" ? "a.m." : "p.m."} {zone}</b>
      <span>{part.weekday}, {part.month} {part.day}, {part.year}</span>
    </time>
  );
}
