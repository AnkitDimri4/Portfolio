// Cloudflare Turnstile, the human check on the forms that send an email (the API's middleware/human.js;
// docs/runbooks/human-check.md). Its script loads only when a form is sent, never with the page, and
// only once. Off while the site has no key (VITE_TURNSTILE_SITE_KEY on Vercel): forms send as before.
export const HUMAN_SITE_KEY = (import.meta.env.VITE_TURNSTILE_SITE_KEY || "").trim();

export const TURNSTILE_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

export const BLOCKED =
  "The human check couldn't load. An ad blocker may be stopping challenges.cloudflare.com: allow it, then send again.";
export const FAILED = "The human check didn't finish. Please send it again.";
export const TIMED_OUT = "The human check timed out. Please send it again.";

let loading = null;

/** Turnstile's API, loading its script the first time; rejects with BLOCKED when it can't load. */
export const loadTurnstile = () => {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    const fail = () => {
      loading = null; // so the next send tries again
      script.remove();
      reject(new Error(BLOCKED));
    };
    script.src = TURNSTILE_SRC;
    script.async = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : fail());
    script.onerror = fail;
    document.head.append(script);
  });
  return loading;
};

/** For tests: forget the loaded script. */
export const resetTurnstileForTests = () => {
  loading = null;
};
