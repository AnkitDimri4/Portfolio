// The human check on a form that sends an email (lib/human.js). `useHuman()` gives the form
// `headers()`, which it awaits as it sends: the token in X-Human, or nothing while the check is off.
// <HumanCheck human={…} /> sits under the send button: a small chip that says what's happening
// (checking, verified), and Cloudflare's checkbox, which slides open only for a visitor it isn't sure
// about. Both follow the site's theme: Cloudflare's checkbox is drawn in the theme of the moment, and
// drawn again when the theme changes, mid-check too (it can't change once drawn). Nothing shows while
// the check is off.
import { useCallback, useEffect, useRef, useState } from "react";
import { FiAlertCircle, FiCheck, FiShield } from "react-icons/fi";
import { FAILED, HUMAN_SITE_KEY, TIMED_OUT, loadTurnstile } from "../../lib/human";
import { useTheme } from "../../lib/theme";
import "./HumanCheck.css";

const WAIT_MS = 120_000; // time to tick the box, when it shows, before the send gives up
const SHOWN_MS = 1_600; // "Verified" stays this long after the send

export function useHuman() {
  const box = useRef(null);
  const widget = useRef(null);
  const pending = useRef(null);
  const fade = useRef(null);
  const [state, setState] = useState("idle");
  const [theme] = useTheme();
  const themeRef = useRef(theme);
  themeRef.current = theme;
  const drawn = useRef(null); // the theme the checkbox was drawn in

  // Ends the one token request waiting, if any
  const settle = useCallback((end) => {
    const waiting = pending.current;
    pending.current = null;
    if (!waiting) return;
    clearTimeout(waiting.timer);
    end(waiting);
  }, []);

  useEffect(
    () => () => {
      clearTimeout(fade.current);
      settle((w) => w.reject(new Error(FAILED)));
      if (widget.current != null) window.turnstile?.remove(widget.current);
    },
    [settle]
  );

  // Draws Cloudflare's checkbox in the site's theme of the moment, once per theme
  const draw = useCallback(
    (turnstile) => {
      if (widget.current != null && drawn.current === themeRef.current) return turnstile.reset(widget.current); // a token is good once
      if (widget.current != null) turnstile.remove(widget.current);
      drawn.current = themeRef.current;
      widget.current = turnstile.render(box.current, {
        sitekey: HUMAN_SITE_KEY,
        execution: "execute",
        appearance: "interaction-only",
        theme: drawn.current,
        size: "flexible",
        callback: (t) => settle((w) => w.resolve(t)),
        "error-callback": () => {
          settle((w) => w.reject(new Error(FAILED)));
          return true; // handled here: no retry loop, the next send starts afresh
        },
        "expired-callback": () => turnstile.reset(widget.current),
        "before-interactive-callback": () => setState("needed"),
        "after-interactive-callback": () => setState("checking"),
      });
    },
    [settle]
  );

  // The theme changed with the checkbox open: draw it again in the new one, still waiting for the tick
  useEffect(() => {
    if (widget.current == null || drawn.current === theme || !pending.current || !window.turnstile) return;
    draw(window.turnstile);
    window.turnstile.execute(widget.current);
  }, [theme, draw]);

  const headers = useCallback(async () => {
    if (!HUMAN_SITE_KEY) return {};
    clearTimeout(fade.current);
    setState("checking");
    try {
      const turnstile = await loadTurnstile();
      const token = await new Promise((resolve, reject) => {
        settle((w) => w.reject(new Error(FAILED)));
        pending.current = { resolve, reject, timer: setTimeout(() => settle((w) => w.reject(new Error(TIMED_OUT))), WAIT_MS) };
        draw(turnstile);
        turnstile.execute(widget.current);
      });
      setState("verified");
      return { "X-Human": token };
    } catch (err) {
      setState("failed");
      throw Object.assign(err, { human: true }); // the form shows its message as it is
    }
  }, [settle, draw]);

  /** After the send: "Verified" fades out; a refused token (the API's 403) shows the warning instead. */
  const done = useCallback((err) => {
    if (!HUMAN_SITE_KEY) return;
    clearTimeout(fade.current);
    if (err?.data?.human) return setState("failed");
    fade.current = setTimeout(() => setState((s) => (s === "verified" ? "idle" : s)), SHOWN_MS);
  }, []);

  return { box, state, headers, done };
}

const WORDS = {
  idle: "Protected from spam",
  checking: "Checking you're human…",
  needed: "One quick check: tick the box",
  verified: "Verified human",
  failed: "Human check didn't pass",
};

export default function HumanCheck({ human }) {
  if (!HUMAN_SITE_KEY) return null;
  const { box, state } = human;
  const Icon = state === "verified" ? FiCheck : state === "failed" ? FiAlertCircle : FiShield;
  return (
    <div className={`human is-${state}`}>
      <p className="human-chip" aria-live="polite">
        <span className="human-icon" aria-hidden="true">
          <Icon />
        </span>
        <span className="human-words">{WORDS[state]}</span>
      </p>
      <div className="human-widget">
        <div className="human-box" ref={box} />
      </div>
    </div>
  );
}
