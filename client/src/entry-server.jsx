import { StrictMode } from "react";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import App from "./App";
import { structuredDataScript } from "./builder/faq";
import { Shell as BuilderShell } from "./builder/Intro";
import Questions from "./builder/Questions";
import { setSnapshot, snapshotScript } from "./lib/api";

/**
 * Renders the page to HTML at build time (see scripts/prerender.js), with `snapshot`: the API's
 * answers then, by path, which the page also carries for the browser (`snapshotScript`).
 */
export const render = (snapshot = {}) => {
  setSnapshot(snapshot);
  const html = renderToString(
    <StrictMode>
      <App />
    </StrictMode>
  );
  // The timeline's closed rows, looked in by the browser's find from the first moment: a link to a line of
  // text (as search engines make) is followed before React has started. React writes `hidden` with no value.
  return html.replace(/(class="jpanel") hidden=""/g, '$1 hidden="until-found"');
};

export { snapshotScript };

/** The resume builder's top bar and heading, written into resume-builder/index.html the same way. */
export const renderBuilder = () => renderToString(<BuilderShell />);

/**
 * The resume builder's questions as plain HTML, for its <noscript>: the builder draws them with
 * JavaScript, which AI crawlers (GPTBot, ClaudeBot and the like) mostly don't run, so without this
 * they saw its top bar and heading alone. Browsers with JavaScript ignore it.
 */
export const builderQuestions = () => renderToStaticMarkup(<Questions />);

/** The resume builder's structured data (its FAQ, and what it is), for its <head>. */
export const builderStructuredData = structuredDataScript;
