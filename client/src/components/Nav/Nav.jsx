import { useEffect, useState, useSyncExternalStore } from "react";
import { FiArrowUpRight, FiBriefcase, FiEdit3, FiLogIn, FiMoon, FiSun, FiUserCheck } from "react-icons/fi";
import { LuBrainCircuit } from "react-icons/lu";
import { NAV, PROFILE, RESUME_BUILDER } from "../../data/profile";
import { useTheme } from "../../lib/theme";
import "./Nav.css";

const useActiveSection = (ids) => {
  const [active, setActive] = useState("");
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [ids]);
  return active;
};

const SECTION_IDS = ["home", ...NAV.map((n) => n.id)];

// The account icon, left of the brain map's: where this browser's sign-in takes you. It's the resume
// builder's sign-in (builder/session.js keeps it as "resume-builder:session"), read here rather than
// through session.js so the home page loads none of the builder's code. Signed out, Sign in (Google or an
// email link); signed in, My resumes, or the admin view for the site's owner, with a ticked person (About's
// is a plain one). The pre-rendered page says Sign in, and hydration moves it to the visitor's own, as the
// theme does (useSyncExternalStore); signing in or out in another tab changes it too (the storage event).
const SESSION_KEY = "resume-builder:session";
const signedInAs = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(SESSION_KEY));
    if (!saved?.token || !(Date.parse(saved.expiresAt) > Date.now())) return "";
    return saved.admin ? "admin" : "user";
  } catch {
    return ""; // storage unavailable (private mode), or not JSON
  }
};
const onStorage = (changed) => {
  window.addEventListener("storage", changed);
  return () => window.removeEventListener("storage", changed);
};
const ACCOUNT = {
  "": { href: "/resume-builder/account/", label: "Sign in", Icon: FiLogIn },
  user: { href: "/resume-builder/account/", label: "My resumes", Icon: FiUserCheck },
  admin: { href: "/resume-builder/admin/", label: "Admin view", Icon: FiUserCheck },
};
const useAccount = () => ACCOUNT[useSyncExternalStore(onStorage, signedInAs, () => "")];

export const ThemeToggle = () => {
  const [theme, setTheme] = useTheme();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button className="icon-btn theme-toggle" onClick={() => setTheme(next)} aria-label={`Switch to ${next} theme`}>
      {theme === "dark" ? <FiSun size={17} /> : <FiMoon size={17} />}
    </button>
  );
};

const Nav = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const active = useActiveSection(SECTION_IDS);
  const account = useAccount();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    // A tablet turned on its side: the menu and its button go (Nav.css), so it closes, or the page behind would
    // stay held still with nothing left to let it go
    const wide = window.matchMedia?.("(min-width: 961px)");
    const onWide = () => wide.matches && setOpen(false);
    wide?.addEventListener?.("change", onWide);
    return () => {
      window.removeEventListener("keydown", onKey);
      wide?.removeEventListener?.("change", onWide);
    };
  }, [open]);

  return (
    <>
      <header className={`nav${scrolled ? " is-scrolled" : ""}${open ? " is-open" : ""}`}>
        <div className="wrap nav-inner">
          <a href="#home" className="brand" title="Back to top" onClick={() => setOpen(false)}>
            <span className="brand-mark" aria-hidden="true">
              AD
            </span>
            <span className="brand-name">Ankit Dimri</span>
          </a>

          <nav className="nav-links" aria-label="Primary">
            {NAV.map((item, i) => (
              <a key={item.id} href={`#${item.id}`} className={active === item.id ? "is-active" : ""} aria-current={active === item.id ? "true" : undefined}>
                <span className="nav-num">0{i + 1}</span>
                {item.label}
              </a>
            ))}
          </nav>

          <div className="nav-actions">
            <a className="icon-btn nav-account" href={account.href} aria-label={account.label} title={account.label}>
              <account.Icon size={17} />
            </a>
            <a className="icon-btn" href="/brain-map/" aria-label="Brain map: my work, mapped" title="Brain map">
              <LuBrainCircuit size={18} />
            </a>
            <ThemeToggle />
            <a className="btn btn-sm nav-hire" href="/freelance/" title="Hire me: websites, iOS and Android apps, AI agents">
              <FiBriefcase size={15} aria-hidden="true" /> Freelance
            </a>
            <a className="btn btn-primary btn-glass btn-sm nav-cta" href="#contact">
              Let's talk <FiArrowUpRight size={16} />
            </a>
            <button className="menu-btn" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((o) => !o)}>
              <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
              <span className="menu-lines" aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="nav-progress" aria-hidden="true" />
      </header>

      <div id="mobile-menu" className={`mobile-menu${open ? " is-open" : ""}`} hidden={!open}>
        <p className="label mm-heading">Menu</p>
        <nav aria-label="Mobile">
          {NAV.map(({ id, label, icon: Icon }, i) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={() => setOpen(false)}
              style={{ "--i": i }}
              className={active === id ? "is-active" : undefined}
              aria-current={active === id ? "true" : undefined}
            >
              <span className="mm-icon" aria-hidden="true">
                <Icon />
              </span>
              <span className="mm-label">{label}</span>
              <span className="mm-num" aria-hidden="true">
                0{i + 1}
              </span>
              <FiArrowUpRight className="mm-arrow" aria-hidden="true" />
            </a>
          ))}
          <a href="/freelance/" style={{ "--i": NAV.length }}>
            <span className="mm-icon" aria-hidden="true">
              <FiBriefcase />
            </span>
            <span className="mm-label">Freelance: hire me</span>
            <FiArrowUpRight className="mm-arrow" aria-hidden="true" />
          </a>
          <a href="/brain-map/" style={{ "--i": NAV.length + 1 }}>
            <span className="mm-icon" aria-hidden="true">
              <LuBrainCircuit />
            </span>
            <span className="mm-label">Brain map</span>
            <FiArrowUpRight className="mm-arrow" aria-hidden="true" />
          </a>
          {/* The resume builder: no longer a button in the hero, so it's here on phones */}
          {RESUME_BUILDER.enabled && (
            <a href={RESUME_BUILDER.href} style={{ "--i": NAV.length + 2 }}>
              <span className="mm-icon" aria-hidden="true">
                <FiEdit3 />
              </span>
              <span className="mm-label">Resume builder</span>
              <FiArrowUpRight className="mm-arrow" aria-hidden="true" />
            </a>
          )}
          <a href={account.href} style={{ "--i": NAV.length + 3 }}>
            <span className="mm-icon" aria-hidden="true">
              <account.Icon />
            </span>
            <span className="mm-label">{account.label}</span>
            <FiArrowUpRight className="mm-arrow" aria-hidden="true" />
          </a>
        </nav>
        <div className="mobile-menu-foot">
          <a className="btn btn-primary mm-cta" href="#contact" onClick={() => setOpen(false)}>
            Let's talk <FiArrowUpRight size={16} />
          </a>
          <div className="mm-row">
            <a className="mm-email" href={`mailto:${PROFILE.email}`}>
              {PROFILE.email}
            </a>
            <div className="mm-socials">
              {PROFILE.socials.map(({ label, href, icon: Icon }) => (
                <a key={label} href={href} target="_blank" rel="noreferrer" className="icon-btn" aria-label={label}>
                  <Icon aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Nav;
