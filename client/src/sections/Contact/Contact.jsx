import { useEffect, useState } from "react";
import { FiArrowUpRight, FiBriefcase, FiCalendar, FiCheck, FiClock, FiCopy, FiGlobe, FiMail, FiSend, FiVideo } from "react-icons/fi";
import { SiGmail, SiWhatsapp } from "../../components/brandIcons";
import { FORM_ID } from "../../components/HireMe/HireMe";
import { Reveal } from "../../lib/reveal";
import { postJSON } from "../../lib/api";
import { BOOKING, PROFILE } from "../../data/profile";
import portrait from "../../assets/img/portrait.webp";
import { bookingEnabled, bookingProps } from "../../lib/booking";
import RiseWords from "../../components/RiseWords";
import FloatChips from "../../components/FloatChips/FloatChips";
import HumanCheck, { useHuman } from "../../components/HumanCheck/HumanCheck";
import "./Contact.css";

// Facts that float beside the title (components/FloatChips): each is on the page in words too, the call's
// only while calls can be booked
const CONTACT_CHIPS = [
  { label: "Open to full-time & freelance", Icon: FiBriefcase, at: { top: "54%", right: "22%" }, depth: 0.8 },
  { label: "Remote · worldwide", Icon: FiGlobe, at: { top: "26%", right: "1%" }, depth: 0.4, far: true },
  ...(bookingEnabled ? [{ label: `${BOOKING.minutes} min · Google Meet`, Icon: FiVideo, at: { bottom: "2%", right: "3%" }, depth: 1 }] : []),
  { label: "India · IST (UTC+5:30)", Icon: FiClock, at: { bottom: "-8%", right: "30%" }, depth: 0.6 },
];

// `company` is the honeypot the API checks: people never see it, bots tend to fill it in.
const EMPTY = { name: "", email: "", msg: "", company: "" };
const SLOW_MS = 5000;
const OFFLINE = "Couldn't reach the server, so your message hasn't gone. Try again in a minute, or write to me directly: my email is on this page.";

const Contact = () => {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState({ state: "idle", message: "" });
  const [copied, setCopied] = useState(false);
  const human = useHuman();
  // The form is pre-rendered; it can only be sent once React is running (see `ready` below).
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  const update = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setStatus({ state: "sending", message: "" });
    // The API sleeps when idle and can take a while to wake up — say so instead of looking stuck.
    const slow = setTimeout(
      () => setStatus({ state: "sending", message: "Still sending — the server is waking up, this can take up to a minute." }),
      SLOW_MS
    );
    try {
      await postJSON("/api/v1/portfolio/sendEmail", form, await human.headers());
      human.done();
      setForm(EMPTY);
      setStatus({ state: "sent", message: "Thanks — your message is on its way. I'll reply soon." });
    } catch (err) {
      human.done(err);
      // No answer at all comes with the browser's own words ("Failed to fetch"), which say nothing to a visitor
      setStatus({ state: "error", message: err.status || err.human ? err.message : OFFLINE });
    } finally {
      clearTimeout(slow);
    }
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const sending = status.state === "sending";

  return (
    <section className="section contact" id="contact" data-far aria-labelledby="contact-title">
      <div className="wrap">
        <Reveal as="p" className="label sec-index">
          (06) — Contact
        </Reveal>
        {/* The title, with a few facts floating beside its second line (laptops) */}
        <div className="contact-head">
          <Reveal as="h2" className="contact-title rise" id="contact-title" delay={1}>
            <RiseWords>
              Let's build something <span className="serif">remarkable.</span>
            </RiseWords>
          </Reveal>
          <FloatChips chips={CONTACT_CHIPS} />
        </div>

        <div className="grid-12 contact-grid">
          <Reveal className="contact-direct" delay={1}>
            <p className="lede">
              Hiring, building a product, or need a mentor for your team? Drop a message — I'd love to hear about it.
            </p>

            {bookingEnabled && (
              <button className="contact-book" type="button" {...bookingProps}>
                <span className="contact-book-avatar">
                  <img src={portrait} alt="" width="48" height="48" loading="lazy" decoding="async" />
                  <FiCalendar aria-hidden="true" />
                </span>
                <span className="contact-book-text">
                  <strong>Schedule a call with {PROFILE.name.split(" ")[0]}</strong>
                  <span className="label">{BOOKING.minutes} min · Google Meet · pick a time that suits you</span>
                </span>
                <FiArrowUpRight className="channel-arrow" aria-hidden="true" />
              </button>
            )}

            {/* For clients: the freelance page, with the services and the work behind them */}
            <a className="contact-book contact-freelance" href="/freelance/">
              <span className="contact-book-avatar contact-freelance-icon" aria-hidden="true">
                <FiBriefcase />
              </span>
              <span className="contact-book-text">
                <strong>Hire me as a freelancer</strong>
                <span className="label">Websites · iOS & Android apps · AI agents</span>
              </span>
              <FiArrowUpRight className="channel-arrow" aria-hidden="true" />
            </a>

            <div className="contact-email">
              <FiMail className="contact-email-icon" aria-hidden="true" />
              <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
              {/* Gmail and the copy, together, so a narrow screen wraps them as a pair */}
              <span className="contact-email-actions">
                <a className="icon-btn" href={PROFILE.gmail} target="_blank" rel="noreferrer" aria-label="Write to me in Gmail" title="Write in Gmail">
                  <SiGmail aria-hidden="true" />
                </a>
                <button className="icon-btn" onClick={copyEmail} aria-label={copied ? "Email copied" : "Copy email address"}>
                  {copied ? <FiCheck /> : <FiCopy />}
                </button>
              </span>
              <span className="sr-only" aria-live="polite">
                {copied ? "Email address copied to clipboard" : ""}
              </span>
            </div>

            <ul className="channels">
              <li>
                <a href={PROFILE.whatsapp} target="_blank" rel="noreferrer">
                  <SiWhatsapp aria-hidden="true" /> WhatsApp <FiArrowUpRight className="channel-arrow" aria-hidden="true" />
                </a>
              </li>
              {PROFILE.socials.map(({ label, href, handle, icon: Icon }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noreferrer">
                    <Icon aria-hidden="true" /> {label} <span className="label">{handle}</span>
                    <FiArrowUpRight className="channel-arrow" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>

          {/* method="post": if it were ever submitted before React loads, nothing ends up in the URL.
              Its id is where the hero's "Hire me" lands (and its card's "Send a message"): tabIndex -1 takes the focus. */}
          <Reveal as="form" className="contact-form" id={FORM_ID} tabIndex={-1} delay={2} onSubmit={submit} method="post">
            <div className="field">
              <label htmlFor="cf-name">Your name</label>
              <input id="cf-name" name="name" autoComplete="name" required maxLength={100} value={form.name} onChange={update} placeholder="Jane Doe" />
            </div>
            <div className="field">
              <label htmlFor="cf-email">Email</label>
              <input id="cf-email" name="email" type="email" autoComplete="email" required maxLength={150} value={form.email} onChange={update} placeholder="jane@company.com" />
            </div>
            <div className="field">
              <label htmlFor="cf-msg">Message</label>
              <textarea id="cf-msg" name="msg" required rows={5} maxLength={5000} value={form.msg} onChange={update} placeholder="Tell me about your project or role…" />
            </div>
            {/* Honeypot: off-screen and hidden from assistive tech. Its name avoids "company" so
                browser autofill (which would fill an organisation field) never triggers it. */}
            <div className="hp-field" aria-hidden="true">
              <label htmlFor="cf-bot-field">Leave this field empty</label>
              <input
                id="cf-bot-field"
                name="bot-field"
                tabIndex={-1}
                autoComplete="off"
                value={form.company}
                onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
              />
            </div>

            <div className="form-foot">
              <button className="btn btn-primary" type="submit" disabled={sending || !ready}>
                {sending ? "Sending…" : "Send message"} <FiSend size={16} />
              </button>
              <p className={`form-status is-${status.state}`} role="status" aria-live="polite">
                {status.message}
              </p>
            </div>
            <p className="form-note">
              I read every message myself. An AI helps me sort them, without seeing your name or email. <a href="/privacy/">Privacy</a>
            </p>
            <HumanCheck human={human} />
          </Reveal>
        </div>
      </div>
    </section>
  );
};

export default Contact;
