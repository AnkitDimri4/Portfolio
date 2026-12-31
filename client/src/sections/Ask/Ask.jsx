import { useEffect, useId, useState } from "react";
import { FiCalendar, FiFileText, FiMail, FiSend } from "react-icons/fi";
import HumanCheck, { useHuman } from "../../components/HumanCheck/HumanCheck";
import { Reveal } from "../../lib/reveal";
import { postJSON } from "../../lib/api";
import { bookingEnabled, bookingProps } from "../../lib/booking";
import "./Ask.css";

const TRY = ["Has he shipped an iOS app?", "What did he build at FileSure?", "Has he built AI agents?", "Is he open to full-time roles?"];
const MAX = 300; // the API's limit (backend/lib/agents.mjs)
const KEEP = 3; // answers shown, newest first; they go with the page
const SLOW_MS = 5000;

/**
 * Ask about me: a question to my own AI agent (POST /agent/ask, docs/features/agents.md), which picks the
 * lines of my resume that answer it, shown here word for word, or says my resume doesn't have it. Its own
 * sentence stands above them only when the API found all of it in those lines.
 */
const Ask = () => {
  const id = useId();
  const [question, setQuestion] = useState("");
  const [answers, setAnswers] = useState([]); // { n, question, reply: { answer, lines: [{ from, text }] } | null }
  const [status, setStatus] = useState({ state: "idle", message: "" });
  const [ready, setReady] = useState(false); // pre-rendered: it can only be sent once React is running
  const human = useHuman();
  useEffect(() => setReady(true), []);

  const asking = status.state === "sending";
  const ask = async (words) => {
    const text = words.trim();
    if (!text || asking) return;
    setQuestion(text);
    setStatus({ state: "sending", message: "Reading my resume…" });
    const slow = setTimeout(() => setStatus({ state: "sending", message: "Still reading: the server is waking up, this can take up to a minute." }), SLOW_MS);
    try {
      const { reply } = await postJSON("/api/v1/portfolio/agent/ask", { question: text }, await human.headers());
      human.done();
      setAnswers((all) => [{ n: (all[0]?.n ?? 0) + 1, question: text, reply: reply ?? null }, ...all].slice(0, KEEP));
      setQuestion("");
      setStatus({ state: "idle", message: "" });
    } catch (err) {
      human.done(err);
      setStatus({ state: "error", message: err.status || err.human ? err.message : "Couldn't reach the server. Please try again, or write to me below." });
    } finally {
      clearTimeout(slow);
    }
  };

  return (
    <section className="ask" id="ask" data-far aria-labelledby={`${id}-title`}>
      <div className="wrap">
        <Reveal className="ask-card">
          <div className="ask-intro">
            <p className="label">Hiring? Ask first</p>
            <h2 className="ask-title" id={`${id}-title`}>
              Ask about <span className="serif">my work.</span>
            </h2>
            <p>An AI agent I built finds the answer in my resume, shows you the exact lines, and says so when it isn't there.</p>
          </div>

          <div className="ask-main">
            <form
              className="ask-form"
              onSubmit={(e) => {
                e.preventDefault();
                ask(question);
              }}
              method="post"
            >
              <label className="sr-only" htmlFor={`${id}-q`}>
                Your question about my work
              </label>
              <input id={`${id}-q`} name="question" value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={MAX} minLength={4} required autoComplete="off" placeholder="Does he know AWS?" />
              <button className="btn btn-primary" type="submit" disabled={!ready || asking}>
                {asking ? "Asking…" : "Ask"} <FiSend size={15} aria-hidden="true" />
              </button>
            </form>
            <ul className="ask-try" aria-label="Questions to try">
              {TRY.map((words) => (
                <li key={words}>
                  <button type="button" onClick={() => ask(words)} disabled={!ready || asking}>
                    {words}
                  </button>
                </li>
              ))}
            </ul>
            <p className={`ask-status is-${status.state}`} role="status">
              {status.message}
            </p>
            <HumanCheck human={human} />

            <ol className="ask-answers" aria-live="polite">
              {answers.map(({ n, question: q, reply }) => (
                <li key={n}>
                  <p className="ask-q">{q}</p>
                  {reply ? (
                    <>
                      {reply.answer && <p className="ask-a">{reply.answer}</p>}
                      <p className="ask-from">
                        <FiFileText aria-hidden="true" /> {reply.answer ? "From my resume" : "Here's what my resume says"}
                      </p>
                      <ul className="ask-lines">
                        {reply.lines.map(({ from, text }) => (
                          <li key={`${from} ${text}`}>
                            <b>{from}</b> {text}
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <>
                      <p className="ask-a">My resume doesn't say. Please ask me directly.</p>
                      <p className="ask-next">
                        <a className="btn btn-sm" href="#contact">
                          Write to me <FiMail size={14} aria-hidden="true" />
                        </a>
                        {bookingEnabled && (
                          <button type="button" className="btn btn-sm" {...bookingProps}>
                            Schedule a call <FiCalendar size={14} aria-hidden="true" />
                          </button>
                        )}
                      </p>
                    </>
                  )}
                </li>
              ))}
            </ol>
            <p className="ask-note">
              Your question goes to an AI service (Groq) and isn't kept by this site. The lines are my resume's own; the AI picks them, and can miss one. All of it is in{" "}
              <a href="/resume" target="_blank" rel="noreferrer">
                my resume
              </a>
              .
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default Ask;
