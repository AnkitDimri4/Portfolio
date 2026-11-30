import "./Ambient.css";

/**
 * Soft colour glows behind a section or a page's header (the hero's, quieter): two blurred blobs that drift
 * slowly and, where the browser can, move a little against the scroll. `side` puts the larger one left or
 * right; `tone` makes it warm (orange, peach by day) or cool (teal, lavender by day). Decoration only.
 * Its parent is positioned and isolated (a `.section` is), so the glows sit behind its words and cards.
 * `page`: behind the whole window instead, staying put as the page scrolls (a page with no full-width
 * sections, the resume builder).
 */
const Ambient = ({ side = "right", tone = "warm", page = false }) => (
  <div className={`ambient ambient--${side} ambient--${tone}${page ? " ambient--page" : ""}`} aria-hidden="true">
    <span />
    <span />
  </div>
);

export default Ambient;
