import { useEffect, useRef, useState } from "react";
import { FiArrowDown, FiArrowUpRight, FiClock, FiFileText, FiMapPin } from "react-icons/fi";
import NeuralField from "../../components/NeuralField";
import LocalTime from "../../components/LocalTime";
import ScrambleText from "../../components/ScrambleText";
import CodeCard from "../../components/CodeCard/CodeCard";
import HeroChips from "./HeroChips";
import RiseWords from "../../components/RiseWords";
import HireMe, { FORM_ID, plainClick } from "../../components/HireMe/HireMe";
import { PROFILE } from "../../data/profile";
import "./Hero.css";

// "A D" as 8-bit ASCII — shown when hovering the name
const INITIALS_BINARY = "01000001 01000100";

/**
 * What I build, one after another: all of them on the page, one shown at a time. The change is made on the
 * page itself, not in React's state, for the same reason as the code card's typing (CodeCard.jsx).
 */
const RoleRotator = ({ items }) => {
  const box = useRef(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const all = box.current.children;
    let i = 0;
    const id = setInterval(() => {
      if (box.current.closest("[data-away]")) return; // nobody sees it (lib/awake.js)
      all[i].classList.remove("is-on");
      i = (i + 1) % all.length;
      all[i].classList.add("is-on"); // it rises in as it's shown (Hero.css)
    }, 2400);
    return () => clearInterval(id);
  }, []);
  return (
    <span ref={box} className="rotator">
      {items.map((item, i) => (
        <span key={item} className={`rotator-item${i === 0 ? " is-on" : ""}`}>
          {item}
        </span>
      ))}
    </span>
  );
};

const Hero = () => {
  // "Hire me" opens the card with every way to reach me; underneath it's a link to the contact form
  const [hiring, setHiring] = useState(false);
  const hire = (e) => {
    if (!plainClick(e)) return;
    e.preventDefault();
    setHiring(true);
  };

  return (
    <section className="hero" id="home" aria-labelledby="hero-name">
      <NeuralField />
      {/* Two soft colour glows that drift slowly behind the words and the card */}
      <div className="hero-blobs" aria-hidden="true">
        <span />
        <span />
      </div>
      <div className="hero-glow" aria-hidden="true" />

      <div className="wrap hero-inner">
        <div className="hero-grid">
          <div className="hero-main">
            <p className="hero-status">
              <span className="hero-beam" aria-hidden="true" />
              <span className="radar" aria-hidden="true" /> Open to full-time roles &amp; freelance
            </p>

            <p className="label hero-hello">
              <ScrambleText text="// hello, world — I'm" immediate speed={26} />
            </p>

            <ScrambleText
              as="h1"
              id="hero-name"
              className="hero-name"
              text={PROFILE.name}
              glyphs="01"
              hoverText={INITIALS_BINARY}
              title="A · D in binary"
              immediate
              speed={70}
            >
              Ankit Dimr<span className="accent">i</span>
            </ScrambleText>

            {/* Word by word, each rising a little after the last */}
            <p className="hero-role rise-now">
              <RiseWords>
                Full-Stack Software <span className="serif">Engineer</span>
              </RiseWords>
            </p>

            <p className="hero-lede">
              I ship products end to end: iOS &amp; Android apps, Next.js and Node.js, and the cloud they run on. At
              FileSure I went from intern to Software Engineer in 3 months, built the mobile apps from scratch (shipped
              to 1.0.13) and took search for 3.8M companies from 60-second timeouts to seconds. Before that, I mentored
              25,000+ developers.
            </p>

            {/* One button: Hire me (its card has every way to reach me, a call included). The resume is a
                quiet link beside it; the resume builder is with this site's project and in the menu. */}
            <div className="hero-cta">
              <a className="btn btn-primary" href={`#${FORM_ID}`} aria-haspopup="dialog" onClick={hire}>
                Hire me <FiArrowUpRight size={18} />
              </a>
              <a className="hero-resume" href={PROFILE.resume} target="_blank" rel="noreferrer">
                <FiFileText size={17} aria-hidden="true" /> Resume
              </a>
              <span className="hero-socials">
                {PROFILE.socials.map(({ label, href, icon: Icon }) => (
                  <a key={label} className="icon-btn" href={href} target="_blank" rel="noreferrer" aria-label={label} title={label}>
                    <Icon size={17} aria-hidden="true" />
                  </a>
                ))}
              </span>
            </div>
          </div>

          <div className="hero-aside">
            <CodeCard />
            <HeroChips />
          </div>
        </div>

        <div className="hero-foot">
          <p className="label hero-where">
            <FiMapPin aria-hidden="true" /> {PROFILE.location}
            <span className="hero-sep" aria-hidden="true" />
            <FiClock aria-hidden="true" /> <LocalTime />
          </p>
          <p className="hero-building">
            <span className="label">Currently building</span>
            <RoleRotator items={PROFILE.roles} />
          </p>
          <a href="#about" className="scroll-cue label">
            Scroll <FiArrowDown aria-hidden="true" />
          </a>
        </div>
      </div>
      {hiring && <HireMe onClose={() => setHiring(false)} />}
    </section>
  );
};

export default Hero;
