import { Reveal } from "../lib/reveal";
import ScrambleText from "./ScrambleText";
import RiseWords from "./RiseWords";

/** "(0N) — Label" eyebrow (decodes on scroll-in) + big display title, its words rising as it scrolls in.
 * `title` may contain JSX. */
const SectionHead = ({ index, label, title, children, id }) => (
  <header className="sec-head">
    <Reveal as="p" className="label sec-index">
      <ScrambleText text={`(${String(index).padStart(2, "0")}) — ${label}`} speed={28} />
    </Reveal>
    <Reveal as="h2" className="sec-title rise" delay={1} id={id}>
      <RiseWords>{title}</RiseWords>
    </Reveal>
    {children && (
      <Reveal delay={2} className="lede">
        {children}
      </Reveal>
    )}
  </header>
);

export default SectionHead;
