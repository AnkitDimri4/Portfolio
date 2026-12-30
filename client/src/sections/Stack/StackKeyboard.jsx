import { useRef, useState } from "react";
import { FiArrowUpRight } from "react-icons/fi";
import { Reveal } from "../../lib/reveal";
import usePhone from "../../lib/usePhone";
import useRail from "../../lib/useRail";
import RailFoot from "../../components/RailFoot/RailFoot";
import { PLACES, STACK, TOOLS, usedAt } from "./stackData";

// Keeps a logo's place until the logos come: the same box as one (1em square, as react-icons draws them)
const Blank = (props) => <svg width="1em" height="1em" {...props} />;

const groupOf = (tool) => STACK.find((g) => g.items.includes(tool)).group;
const drawn = (el) => Boolean(el?.getClientRects().length);

/**
 * To a place on the page: its project's card (picked in its tabs, on a laptop) or its row on the timeline,
 * brought into view. Its section otherwise, as the link says; and in a new tab or window, where one's asked for.
 */
const goTo = (place) => (e) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  const tab = document.getElementById(place.tab ?? `ptab-${place.project}`);
  const cards = [...document.querySelectorAll(`[data-project="${place.project}"]`)];
  const target = drawn(tab) ? (tab.closest(".ptabs") ?? tab.closest(".jline")) : cards.find(drawn);
  if (!target) return;
  e.preventDefault();
  if (drawn(tab)) {
    tab.click();
    tab.focus({ preventScroll: true }); // the Tab key carries on from there
  }
  target.scrollIntoView({ block: "start", inline: "center" });
};

/** What the keyboard's screen says: of the pressed key, or of the picked place. */
const Screen = ({ tool, place, icons, notes }) => {
  if (tool) {
    const Icon = icons?.[tool] ?? Blank;
    return (
      <>
        <span className="kb-screen-logo">
          <Icon aria-hidden="true" />
        </span>
        <p className="kb-screen-name">
          <strong>{tool}</strong> <span className="label">{groupOf(tool)}</span>
        </p>
        <p className="kb-screen-line">
          {notes?.[tool] ?? "I use it, but nothing on this page shows it yet."}{" "}
          {!notes?.[tool] && <a href="#contact">Ask me about it</a>}
        </p>
      </>
    );
  }
  return (
    <>
      <span className="kb-screen-logo kb-screen-count" aria-hidden="true">
        {place.tools.length}
      </span>
      <p className="kb-screen-name">
        <strong>{place.name}</strong>{" "}
        <span className="label">
          {place.tools.length} of {TOOLS.length} tools<span className="sr-only">: {place.tools.join(", ")}</span>
        </span>
      </p>
      <p className="kb-screen-line">
        {place.what}{" "}
        <a href={place.at} onClick={goTo(place)}>
          See it <FiArrowUpRight aria-hidden="true" />
        </a>
      </p>
    </>
  );
};

/**
 * My tools as a keyboard, a row of keys for each group. Press a key: its screen says what I did with the
 * tool, and the jobs and projects that used it light up. Press one of those: all of its keys light up.
 * FileSure is lit to begin with, so there's something to see before the first press, and without JavaScript.
 *
 * The keys are one stop for the Tab key, then the arrow keys move over them as they lie; a letter goes to
 * the next tool that starts with it. Every group and tool is in the page at its full size from the start;
 * each logo is drawn, and each line said, once `icons` and `notes` have come (Stack.jsx).
 *
 * On phones the groups are a row to swipe under the screen (Stack.css), as Certificates' are, so a pressed
 * key's line is always in sight: a mouse can drag it too, and the line and count under it say where you are
 * (lib/useRail.js, RailFoot).
 */
const StackKeyboard = ({ icons, notes }) => {
  const [pick, setPick] = useState({ place: "filesure" });
  const [at, setAt] = useState(TOOLS[0]); // the key that Tab lands on
  const keys = useRef(new Map());
  const phone = usePhone();
  const row = useRef(null);
  const none = useRef(null); // laptops: every row in sight, nothing to drag
  const thumb = useRef(null);
  const current = useRail(phone ? row : none, thumb, STACK.length);

  const place = PLACES.find((p) => p.id === pick.place);
  const lit = place ? place.tools : [];
  const users = pick.tool ? usedAt(pick.tool) : [];

  const press = (tool) => {
    setAt(tool);
    setPick({ tool });
  };

  const onKeyDown = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const from = TOOLS.indexOf(at);
    let to;
    if (e.key === "ArrowRight") to = TOOLS[from + 1];
    else if (e.key === "ArrowLeft") to = TOOLS[from - 1];
    else if (e.key === "Home") to = TOOLS[0];
    else if (e.key === "End") to = TOOLS.at(-1);
    else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      // The nearest key in the next line that way, whatever the lines are at this width
      const way = e.key === "ArrowUp" ? -1 : 1;
      const box = (tool) => keys.current.get(tool).getBoundingClientRect();
      const here = box(at);
      const far = (tool) => {
        const b = box(tool);
        const down = (b.top - here.top) * way;
        return down > here.height / 2 ? down * 10 + Math.abs(b.left + b.width / 2 - here.left - here.width / 2) : Infinity;
      };
      to = TOOLS.map((tool) => [far(tool), tool]).reduce((a, b) => (b[0] < a[0] ? b : a), [Infinity])[1];
    } else if (/^[a-z0-9]$/i.test(e.key)) {
      const starts = (tool) => tool[0].toLowerCase() === e.key.toLowerCase();
      to = TOOLS.slice(from + 1).find(starts) ?? TOOLS.find(starts);
      if (to) press(to);
    } else return;
    e.preventDefault(); // the page doesn't scroll under it, at the ends either
    if (!to) return;
    setAt(to);
    keys.current.get(to).focus();
  };

  return (
    <Reveal className="kb">
      <div className="kb-top">
        <div className="kb-screen" role="status">
          <Screen tool={pick.tool} place={place} icons={icons} notes={notes} />
        </div>
        <div className="kb-places" role="group" aria-label="Light up the tools of a job or a project">
          {PLACES.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`kb-place${users.includes(p.id) ? " is-lit" : ""}`}
              aria-pressed={pick.place === p.id}
              onClick={() => setPick({ place: p.id })}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      <div ref={row} className="kb-rows" onKeyDown={onKeyDown}>
        {STACK.map((group) => {
          const on = group.items.filter((name) => lit.includes(name)).length;
          return (
            <div className="kb-row" key={group.group}>
              <h3 className="stack-group">
                {group.group} <span className={on ? "is-lit" : undefined}>{on ? `${on} of ${group.items.length}` : group.items.length}</span>
              </h3>
              <ul className="stack-items" style={{ "--keys": group.items.length }}>
                {group.items.map((name) => {
                  const Icon = icons?.[name] ?? Blank;
                  const order = lit.indexOf(name);
                  return (
                    <li key={name}>
                      <button
                        ref={(el) => {
                          if (el) keys.current.set(name, el);
                          else keys.current.delete(name);
                        }}
                        type="button"
                        className={`key${order >= 0 ? " is-lit" : ""}`}
                        style={order >= 0 ? { "--i": order } : undefined}
                        aria-pressed={pick.tool === name}
                        tabIndex={at === name ? 0 : -1}
                        onFocus={() => setAt(name)} // however it got there: the arrow keys go on from it
                        onClick={() => press(name)}
                      >
                        <Icon aria-hidden="true" />
                        <span>{name}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
      <RailFoot phone thumb={thumb} current={current} total={STACK.length} />
    </Reveal>
  );
};

export default StackKeyboard;
