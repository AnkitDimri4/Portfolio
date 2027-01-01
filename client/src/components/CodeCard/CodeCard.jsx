import { useEffect, useRef, useState } from "react";
import { FiCheckCircle, FiGitBranch, FiGitCommit } from "react-icons/fi";
import { SiNodedotjs, SiPython, SiReact, SiTypescript } from "../brandIcons";
import { useApi } from "../../lib/api";
import { num } from "../../lib/figures";
import { useInView } from "../../lib/reveal";
import { allContributions } from "../../data/profile";
import "./CodeCard.css";

// What a recruiter scans for first: since when I've built, where, what I build, and that I'm available.
// Lines stay under ~40 characters so phones show them whole. "since 2021" is Journey's self-taught start
// (profile.js): no "years of experience" here, as they'd read as full-time years, and some were part-time.
const SOURCE = `const engineer = {
  name: "Ankit Dimri",
  role: "Software Engineer",
  building: "since 2021",
  based: "Dehradun, India (IST)",
  remote: ["US", "Europe", "worldwide"],
  mobile: ["iOS", "Android"],
  web: ["Next.js", "Node.js"],
  cloud: ["GCP", "AWS", "Jenkins"],
  ai: ["Python", "TensorFlow"],
  mentored: 25000,
  openTo: ["full-time", "freelance"],
};

engineer.ship("your next product");`;

// Tiny tokenizer — just enough TypeScript for the snippet above.
const TOKEN = /(\/\/.*$)|("(?:[^"\\]|\\.)*")|\b(const|let|true|false)\b|\b(\d+)\b|([A-Za-z_$][\w$]*)(?=\s*:)|([A-Za-z_$][\w$]*)(?=\s*\()|([{}[\]();,.:=])/g;
const CLASSES = [null, "com", "str", "key", "num", "prop", "fn", "pun"];

const tokenize = (line) => {
  const out = [];
  let last = 0;
  for (const m of line.matchAll(TOKEN)) {
    if (m.index > last) out.push(["", line.slice(last, m.index)]);
    const g = m.findIndex((v, i) => i > 0 && v !== undefined);
    out.push([CLASSES[g], m[0]]);
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push(["", line.slice(last)]);
  return out;
};

const LINES = SOURCE.split("\n").map(tokenize);

// The same pieces one after another, each with its line and how many letters come before it
const PIECES = [];
LINES.forEach((tokens, line) => {
  for (const [, text] of tokens) {
    const last = PIECES.at(-1);
    PIECES.push({ line, text, from: last ? last.from + last.text.length : 0 });
  }
});

/**
 * Types the code on the card, from an empty editor to its end, then `onDone`. Returns what stops it.
 *
 * It writes the letters into the page itself, as ScrambleText does. As React's state, each step had the card
 * drawn again, and React takes over what's below the first screen (App.jsx) only while nothing else asks for
 * it, from the start each time: on a slow phone, which doesn't even show the card, nothing down there worked
 * before the last letter, 9 s in.
 */
const typeCode = (code, onDone) => {
  const lines = code.querySelectorAll(".code-line");
  const texts = [...code.querySelectorAll(".code-text > span")].map((el) => el.firstChild);
  for (const text of texts) text.data = "";
  code.classList.add("is-typed"); // seen from here on (CodeCard.css)
  let typed = 0;
  let at = 0; // the piece being typed
  const id = setInterval(() => {
    typed += 3;
    lines[PIECES[at].line].classList.remove("is-at");
    for (; at < PIECES.length; at += 1) {
      const { text, from } = PIECES[at];
      texts[at].data = text.slice(0, typed - from);
      if (typed < from + text.length) break;
    }
    lines[(PIECES[at] ?? PIECES.at(-1)).line].classList.add("is-at");
    if (at < PIECES.length) return;
    clearInterval(id);
    onDone();
  }, 22);
  return () => clearInterval(id);
};

const lessMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const CodeCard = () => {
  const cardRef = useRef(null);
  const codeRef = useRef(null);
  const gh = useApi("/api/v1/portfolio/github");
  const contributions = allContributions(gh.data?.totalCommits);
  const [done, setDone] = useState(false);
  const inView = useInView(codeRef); // never on a phone, unless it's turned on its side: the card isn't shown

  useEffect(() => {
    if (!inView || lessMotion()) return undefined; // with less motion, it's all there from the start (CodeCard.css)
    let stop;
    const start = setTimeout(() => {
      stop = typeCode(codeRef.current, () => setDone(true));
    }, 700);
    return () => {
      clearTimeout(start);
      stop?.();
    };
  }, [inView]);

  // 3D tilt + glare that follows the pointer
  const onMove = (e) => {
    if (lessMotion()) return;
    const el = cardRef.current;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--ry", `${(x - 0.5) * 16}deg`);
    el.style.setProperty("--rx", `${(0.5 - y) * 12}deg`);
    el.style.setProperty("--gx", `${x * 100}%`);
    el.style.setProperty("--gy", `${y * 100}%`);
  };
  const onLeave = () => {
    const el = cardRef.current;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    // Pointer is tracked on the flat stage: in 3D, parts of the tilted card sit behind
    // their own wrappers, which would otherwise fire false pointerleave events.
    <div className="code-card-stage" onPointerMove={onMove} onPointerLeave={onLeave}>
      <div className="code-sway">
      <div className="code-tilt" ref={cardRef}>
      {/* back layer: a second editor window deep behind the card */}
      <div className="code-ghost" aria-hidden="true">
        <div className="code-ghost-head">
          <span className="code-dots">
            <i />
            <i />
            <i />
          </span>
          <span className="code-ghost-file">
            <SiPython /> api.py
          </span>
        </div>
        <div className="code-ghost-body">
          <div>
            <span className="t-fn">@app.post</span>(<span className="t-str">"/categorize"</span>)
          </div>
          <div>
            <span className="t-key">def</span> <span className="t-fn">categorize</span>(tx: Tx):
          </div>
          <div className="code-ghost-indent">
            <span className="t-key">return</span> model.<span className="t-fn">predict</span>(tx)
          </div>
        </div>
      </div>
      <figure className="code-card" aria-label="Code snippet describing Ankit Dimri as an engineer">
        <div className="code-head">
          <span className="code-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="code-tab">
            <SiTypescript aria-hidden="true" /> engineer.ts
          </span>
          <span className="code-branch label">
            <FiGitBranch aria-hidden="true" /> main
          </span>
        </div>

        {/* All of it is in the page from the start, unseen until it's typed; the cursor is on the line `is-at` */}
        <pre ref={codeRef} className="code-body" aria-hidden="true">
          <code>
            {LINES.map((tokens, li) => (
              <span className={`code-line${li === 0 ? " is-at" : ""}`} key={li}>
                <span className="code-ln">{li + 1}</span>
                <span className="code-text">
                  {tokens.map(([cls, text], i) => (
                    <span key={i} className={cls ? `t-${cls}` : undefined}>
                      {text}
                    </span>
                  ))}
                </span>
              </span>
            ))}
          </code>
        </pre>

        <div className={`code-term${done ? " is-done" : ""}`} aria-live="off">
          <p>
            <span className="t-key">$</span> npm run ship
          </p>
          <p className="code-ok">
            <FiCheckCircle aria-hidden="true" /> build passed · 0 errors · 0 warnings
          </p>
        </div>

        <div className="code-status label" aria-hidden="true">
          <span>TypeScript</span>
          <span>UTF-8</span>
          <span>Ln {LINES.length}, Col 1</span>
        </div>
        <span className="code-glare" aria-hidden="true" />
      </figure>
      {/* front layers: glass chips floating toward the viewer */}
      <div className="code-chip code-chip--stack" aria-hidden="true">
        <SiReact style={{ color: "#61DAFB" }} />
        <SiNodedotjs style={{ color: "#6CC24A" }} />
        <SiPython style={{ color: "#FFD43B" }} />
        <SiTypescript style={{ color: "#3178C6" }} />
      </div>
      {contributions != null && (
        <div className="code-chip code-chip--commits" aria-hidden="true">
          <FiGitCommit />
          <b>{num(contributions)}</b> contributions
          <span className="code-chip-live" />
        </div>
      )}
      </div>
      </div>
    </div>
  );
};

export default CodeCard;
