import { useEffect, useRef } from "react";
import { useInView } from "../../lib/reveal";
import "./FloatChips.css";

/**
 * Glass chips floating round something (the "glow-up" pattern): each pops in a little after the page's
 * words, drifts slowly, and follows the pointer by its depth (a `far` one less, softly blurred and behind).
 * `chips`: [{ label, Icon, at: { top|bottom, left|right }, depth: 0–1, far? }], placed in the nearest
 * positioned parent. They pop in as they come into view. Decoration only, so screen readers skip them:
 * what they say is on the page in words too. Laptops only (FloatChips.css).
 */
const FloatChips = ({ chips, className = "" }) => {
  const box = useRef(null);
  const inView = useInView(box);
  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    // The pointer is followed across the chips' own section (or page), not just over the chips
    const area = el.parentElement?.closest("section, header, main") ?? window;
    let frame = 0;
    let x = 0;
    let y = 0;
    const paint = () => {
      frame = 0;
      el.style.setProperty("--px", x.toFixed(3));
      el.style.setProperty("--py", y.toFixed(3));
    };
    const move = (e) => {
      x = e.clientX / window.innerWidth - 0.5;
      y = e.clientY / window.innerHeight - 0.5;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    area.addEventListener("pointermove", move);
    return () => {
      area.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={box} className={`fchips${inView ? " in" : ""}${className ? ` ${className}` : ""}`} aria-hidden="true">
      {chips.map(({ label, Icon, at, depth, far }, i) => (
        <span key={label} className={far ? "fchip is-far" : "fchip"} style={{ ...at, "--d": depth, "--i": i }}>
          <span className="fchip-icon">
            <Icon />
          </span>
          {label}
        </span>
      ))}
    </div>
  );
};

export default FloatChips;
