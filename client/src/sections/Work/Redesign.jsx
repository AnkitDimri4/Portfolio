import { useEffect, useId, useRef, useState } from "react";
import { FiX } from "react-icons/fi";
import before from "../../assets/img/redesign/before.webp";
import after from "../../assets/img/redesign/after.webp";
import "./Redesign.css";

/**
 * The redesign's numbers: Lighthouse on the production build, the previous design against the new one, as
 * the README's Performance table has them (measured at the redesign, 19 September 2026). "~" where the
 * README says about.
 */
export const NUMBERS = [
  { what: "Performance on a phone", before: "66", after: "~90" },
  { what: "Accessibility", before: "76", after: "100" },
  { what: "Largest paint on a phone", before: "6.4 s", after: "~2.9 s" },
  { what: "Page weight", before: "1,918 kB", after: "~250 kB" },
  { what: "Requests", before: "50", after: "15" },
];

/**
 * This site before and after its redesign, in a dialog: the two designs' first screens at the same size,
 * one over the other, with a divider to drag (or move with the arrow keys), and the numbers under them.
 * The before is a frame of the previous design's recording (docs/media/old-design.mp4), the after the
 * home page today with its live numbers. Mounted only when asked for (Work.jsx loads it then), so the
 * pictures cost nothing until someone opens it. Escape, Close or a click outside closes it.
 */
const Redesign = ({ onClose }) => {
  const dialog = useRef(null);
  const title = useId();
  const [split, setSplit] = useState(50); // where the divider is, in % from the left: before left, after right

  useEffect(() => {
    const el = dialog.current;
    if (!el.open) el.showModal();
    // the page behind keeps still while the dialog is open
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, []);

  return (
    <dialog ref={dialog} className="redesign" aria-labelledby={title} onClose={onClose} onClick={(e) => e.target === dialog.current && dialog.current.close()}>
      <div className="redesign-inner">
        <header className="redesign-bar">
          <div>
            <p className="label">This site · redesigned 19 September 2026</p>
            <h2 id={title} className="redesign-title">
              Before and after
            </h2>
          </div>
          <button type="button" className="icon-btn" onClick={() => dialog.current.close()} aria-label="Close" autoFocus>
            <FiX />
          </button>
        </header>

        <div className="redesign-compare" style={{ "--split": `${split}%` }}>
          <img src={before} alt="The previous design: a black hero that says “Hi, I'm”, with Hire Me and My Resume buttons, and a side menu" width="1600" height="843" decoding="async" />
          <img
            src={after}
            className="redesign-after"
            alt="The new design: “Ankit Dimri, Full-Stack Software Engineer”, a short introduction, Hire me, and a card of code with live numbers"
            width="1600"
            height="843"
            decoding="async"
          />
          <span className="redesign-tag" aria-hidden="true">
            Before
          </span>
          <span className="redesign-tag redesign-tag--after" aria-hidden="true">
            After
          </span>
          <span className="redesign-handle" aria-hidden="true" />
          <input
            type="range"
            min="0"
            max="100"
            value={split}
            onChange={(e) => setSplit(Number(e.target.value))}
            aria-label="Compare the designs: the previous one on the left, the new one on the right"
            aria-valuetext={`${100 - split}% of the new design showing`}
          />
        </div>

        <ul className="redesign-numbers" aria-label="The numbers, before and after">
          {NUMBERS.map((n) => (
            <li key={n.what}>
              <span className="label">{n.what}</span>
              <span className="redesign-change">
                <span className="redesign-was">{n.before}</span>
                <span aria-hidden="true">→</span>
                <span className="sr-only">to</span>
                <b>{n.after}</b>
              </span>
            </li>
          ))}
        </ul>
        <p className="redesign-note">Lighthouse on the production build, at the redesign. Drag the line, or use the arrow keys, to compare.</p>
      </div>
    </dialog>
  );
};

export default Redesign;
