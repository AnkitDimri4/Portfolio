import { useRef, useState } from "react";
import { FiArrowUpRight, FiBookOpen, FiPlus } from "react-icons/fi";
import SectionHead from "../../components/SectionHead";
import { Reveal } from "../../lib/reveal";
import { useIsomorphicLayoutEffect } from "../../lib/useIsomorphicLayoutEffect";
import { DEGREE, JOURNEY, monthsOf } from "../../data/profile";
import { duration } from "../../data/resume";
import Ambient from "../../components/Ambient/Ambient";
import "./Journey.css";

// Where each stretch sits on the timeline: whole years, from the first one's to the last one's, worked out
// from the dates alone. A job still going ("Present") reaches the month the site was built in.
const months = (span) => monthsOf({ roles: [span] });
const EVERY = JOURNEY.flatMap((item) => item.spans.flatMap(months));
const FIRST_YEAR = Math.floor(Math.min(...EVERY) / 12);
const LAST_YEAR = Math.floor(Math.max(...EVERY) / 12);
const YEARS = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i);
const share = (n) => `${((n / (YEARS.length * 12)) * 100).toFixed(3)}%`;
const place = (span) => {
  const all = months(span);
  return { left: share(all[0] - FIRST_YEAR * 12), width: share(all.length) };
};
// Every month counted once, the first and the last too, as LinkedIn does
const howLong = (item) => duration(new Set(item.spans.flatMap(months)).size);

// The one open at first: the job with the most to read. The timeline above it shows them all.
const FIRST = Math.max(0, JOURNEY.findIndex((item) => item.id === "filesure"));

const Points = ({ points }) => (
  <ul className="jpoints">
    {points.map((p) => (
      <li key={p}>{p}</li>
    ))}
  </ul>
);

/**
 * What a role covered, a line for each part: the latest role's first is open, and any other opens with a
 * press. Every word is in the page either way, for search engines and for the browser's own find, which
 * opens the line it's in.
 */
const Areas = ({ groups, opened }) => (
  <div className="jareas">
    {groups.map(([area, points], i) => (
      <details className="jarea" key={area} open={opened && i === 0}>
        <summary>
          <span className="jarea-name">{area}</span>
          <span className="label">{points.length === 1 ? "1 point" : `${points.length} points`}</span>
          <FiPlus aria-hidden="true" />
        </summary>
        <Points points={points} />
      </details>
    ))}
  </div>
);

const Did = ({ summary, highlights, points, opened = true }) => (
  <>
    {summary && <p className="jrole-summary">{summary}</p>}
    {highlights ? <Areas groups={highlights} opened={opened} /> : points.length > 0 && <Points points={points} />}
  </>
);

/** One stretch in full: what and where on the left, what I did on the right. */
const Panel = ({ item }) => (
  <div className="jpanel-inner">
    <div className="jpanel-about">
      {/* Its roles have their titles beside it; where there's one, or none, its own title is the heading */}
      <h3 className="jpanel-title">{item.roles?.length > 0 ? item.short : item.title}</h3>
      <p className="jpanel-org">{item.org}</p>
      <p className="label jpanel-when">
        {item.period} <span aria-hidden="true">·</span> {howLong(item)}
      </p>
      {item.links?.length > 0 && (
        <p className="jpanel-links">
          {item.links.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noreferrer">
              {l.label} <FiArrowUpRight aria-hidden="true" />
            </a>
          ))}
        </p>
      )}
      {item.skills?.length > 0 && (
        <div className="jpanel-skills">
          <p className="label">Skills gained</p>
          <ul className="chips">
            {item.skills.map((s) => (
              <li className="chip" key={s}>
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
    <div className="jpanel-did">
      {item.roles?.length > 0 ? (
        <ol className="jroles">
          {item.roles.map((r, i) => (
            <li key={`${r.title} ${r.period}`}>{/* one title can come twice: a change of employment type */}
              <p className="jrole">
                <span>{r.title}</span>
                <span className="label">{r.period}</span>
              </p>
              <Did {...r} opened={i === 0} />
            </li>
          ))}
        </ol>
      ) : (
        <Did {...item} />
      )}
    </div>
  </div>
);

/**
 * My years as a timeline to press: a row for each job and each stretch of learning, drawn from its first
 * month to its last, so what overlapped is seen at a glance. The picked one opens below. It took the place
 * of a list that ran on for five screens. The rest stay in the page, unseen: the browser's find looks in
 * them too (`hidden="until-found"`), and opens the one with the words. Without JavaScript, all of them show.
 */
const Timeline = () => {
  const [active, setActive] = useState(FIRST);
  const tabs = useRef([]);
  const panels = useRef(null);

  // React knows `hidden` only as on or off
  useIsomorphicLayoutEffect(() => {
    for (const el of panels.current.children) if (el.hidden) el.setAttribute("hidden", "until-found");
  }, [active]);

  // The browser opens one by itself when the words are in it: its own find, or a link straight to a line of
  // text (`#:~:text=`), which it may have followed before React took the page over. That's the picked one.
  useIsomorphicLayoutEffect(() => {
    const box = panels.current;
    const pick = (match) => {
      const at = [...box.children].findIndex(match);
      if (at >= 0) setActive(at);
    };
    const found = (e) => pick((el) => el.contains(e.target));
    box.addEventListener("beforematch", found);
    pick((el, i) => i !== FIRST && !el.hidden);
    return () => box.removeEventListener("beforematch", found);
  }, []);

  // A pressed row's words open under the timeline, which can be below the window's edge: they're brought into
  // view, as far as the row itself stays in sight under the top bar
  const press = (i) => (e) => {
    setActive(i);
    const under = panels.current.getBoundingClientRect().top - window.innerHeight * 0.6;
    const room = e.currentTarget.getBoundingClientRect().top - 96;
    const by = Math.min(under, room);
    if (by > 24) window.scrollBy({ top: by });
  };

  // The rows are a list of tabs, one under the other: up, down, Home and End move between them
  const onKeyDown = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; // the browser's own: to the top of the page, say
    const last = JOURNEY.length - 1;
    const next = { ArrowDown: active === last ? 0 : active + 1, ArrowUp: active === 0 ? last : active - 1, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <>
      <Reveal className="jline">
        <div className="jline-head">
          <p className="label">
            {YEARS[0]} to {YEARS.at(-1)} <span aria-hidden="true">·</span> pick one
          </p>
          <p className="label jline-key">
            <span className="is-work">Work</span> <span className="is-learning">Learning</span>
          </p>
        </div>
        <div className="jline-rows">
          <div className="jline-years" aria-hidden="true">
            {YEARS.map((y) => (
              <span key={y} className="label">
                {y}
              </span>
            ))}
          </div>
          <div role="tablist" aria-orientation="vertical" aria-label="My experience and learning" onKeyDown={onKeyDown}>
            {JOURNEY.map((item, i) => (
              <button
                key={item.id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`jtab-${item.id}`}
                className={`jrow is-${item.tag.toLowerCase()}`}
                aria-selected={active === i}
                aria-controls={`jpanel-${item.id}`}
                tabIndex={active === i ? 0 : -1}
                onClick={press(i)}
              >
                <span className="jrow-name">
                  <strong>{item.short}</strong> <span>{item.kind}</span>
                </span>{" "}
                <span className="jrow-track" aria-hidden="true">
                  {item.spans.map((span, j) => (
                    <span key={j} className="jrow-bar" style={{ ...place(span), "--i": i }} />
                  ))}
                </span>
                <span className="jrow-when label">{howLong(item)}</span>
              </button>
            ))}
          </div>
        </div>
        <p className="jline-degree">
          <FiBookOpen aria-hidden="true" /> {DEGREE.title} <span className="label">{DEGREE.where}</span>
        </p>
      </Reveal>

      <div ref={panels} className="jpanels">
        {JOURNEY.map((item, i) => (
          <div
            key={item.id}
            id={`jpanel-${item.id}`}
            role="tabpanel"
            aria-labelledby={`jtab-${item.id}`}
            className="jpanel"
            hidden={active !== i}
            // Only words in it: a stop of its own for the Tab key, while it's the one shown (one left for the browser's find still takes focus)
            tabIndex={active !== i || item.links?.length || item.highlights || item.roles?.length ? undefined : 0}
          >
            <Panel item={item} />
          </div>
        ))}
      </div>
    </>
  );
};

const Journey = () => (
  <section className="section journey" id="journey" data-far aria-labelledby="journey-title">
    <Ambient side="left" tone="warm" />
    <div className="wrap">
      <div className="journey-head">
        <SectionHead
          index={3}
          label="Journey"
          id="journey-title"
          title={
            <>
              Experience <span className="serif">&amp; learning.</span>
            </>
          }
        >
          Shipping production software as a Software Engineer, after three years mentoring thousands of developers.
        </SectionHead>
        <a className="btn btn-sm journey-map" href="/brain-map/">
          See it as a brain map <FiArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
      <Timeline />
    </div>
  </section>
);

export default Journey;
