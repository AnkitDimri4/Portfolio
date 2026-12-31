import { StrictMode, startTransition } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./styles/global.css";
import App from "./App";
import { reportVitals } from "./lib/vitals.js?home"; // its own copy in the page's bundle: no file of its own before the first paint

const container = document.getElementById("root");
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// Production HTML is pre-rendered (scripts/prerender.js), so React attaches to the existing
// markup; the dev server serves an empty root and renders from scratch.
// As a transition, React takes over the nav and the hero in short slices too, not only what's below them
// (App.jsx): in one go it held a slow phone for a fifth of a second. A tap in between is answered at once.
if (container.firstElementChild) startTransition(() => void hydrateRoot(container, app));
else createRoot(container).render(app);
reportVitals("home"); // real visits' timings, for Site health (lib/vitals.js)
