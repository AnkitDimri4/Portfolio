import { useEffect, useRef } from "react";
import { SiGooglecloud, SiNextdotjs, SiNodedotjs, SiReact } from "react-icons/si";
import { TbSparkles } from "react-icons/tb";

// Skills as glass chips floating round the code card: each pops in after the words, drifts slowly, and
// follows the pointer by its depth (the far ones less, softly blurred and behind the card). Decoration
// only: the same skills are in the Stack section, so screen readers skip them. Laptops only (Hero.css).
const CHIPS = [
  { label: "React Native", Icon: SiReact, at: { top: "-6%", left: "-6%" }, depth: 0.9 },
  { label: "Google Cloud", Icon: SiGooglecloud, at: { top: "-12%", right: "26%" }, depth: 0.3, far: true },
  { label: "Next.js", Icon: SiNextdotjs, at: { top: "44%", right: "-5%" }, depth: 0.6 },
  { label: "AI agents", Icon: TbSparkles, at: { bottom: "-6%", left: "1%" }, depth: 1 },
  { label: "Node.js", Icon: SiNodedotjs, at: { bottom: "-7%", right: "16%" }, depth: 0.7 },
];

const HeroChips = () => {
  const box = useRef(null);
  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const hero = el.closest(".hero") ?? window;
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
    hero.addEventListener("pointermove", move);
    return () => {
      hero.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={box} className="hero-chips" aria-hidden="true">
      {CHIPS.map(({ label, Icon, at, depth, far }, i) => (
        <span key={label} className={far ? "hero-chip is-far" : "hero-chip"} style={{ ...at, "--d": depth, "--i": i }}>
          <span className="hero-chip-icon">
            <Icon />
          </span>
          {label}
        </span>
      ))}
    </div>
  );
};

export default HeroChips;
