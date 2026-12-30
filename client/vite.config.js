import { existsSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { LATEST as LATEST_ACTIVITY } from "./scripts/activity.js";

// The commit Vercel built, for the admin view's Site health to say when the site has been deployed since
// its report was measured (VERCEL_GIT_COMMIT_SHA is Vercel's; a local build has none)
process.env.VITE_DEPLOY_SHA ??= process.env.VERCEL_GIT_COMMIT_SHA ?? "";

// The month it's built in ("Dec 2026", as the resume writes its dates): what "Present" means on the page
// (monthsOf, src/data/profile.js). The month alone, so the page's files stay the same from day to day.
process.env.VITE_BUILT ??= new Date().toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

// `npm start` serves public/'s own pages (the download page, privacy, terms, the brain map) at their
// folder's URL, as Vercel does, instead of falling back to the portfolio.
const publicPages = {
  name: "public-pages",
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      const [path, query] = req.url.split("?");
      if (path.endsWith("/") && existsSync(join(server.config.publicDir, path, "index.html"))) {
        req.url = `${path}index.html${query ? `?${query}` : ""}`;
      }
      next();
    });
  },
};

// Visits to public/'s own pages (src/lib/visits-page.js, with Google's web-vitals before it): one file,
// /visits.js, for the pages that ask for it. Apart from the bundle, so no other page's files change.
const VISITS = ["./node_modules/web-vitals/dist/web-vitals.iife.js", "./src/lib/visits-page.js"];
const visitsSource = () => VISITS.map((file) => readFileSync(new URL(file, import.meta.url), "utf8").trimEnd()).join("\n") + "\n";
const pageVisits = {
  name: "page-visits",
  configureServer(server) {
    server.middlewares.use("/visits.js", (_req, res) => res.setHeader("Content-Type", "text/javascript").end(visitsSource()));
  },
  generateBundle() {
    // the browser's build alone, not the pre-render's
    if (this.environment?.name !== "ssr") this.emitFile({ type: "asset", fileName: "visits.js", source: visitsSource() });
  },
};

// `npm run preview` serves the build with the headers Vercel sends (vercel.json), each rule on the
// paths it matches (the Content-Security-Policy on all of them; the microphone allowed on the English
// coach's page alone), so every page can be tried before a deploy. vercel.json's sources are regular
// expressions as they are. upgrade-insecure-requests is left out: the preview runs on plain http. (The
// public copy has no vercel.json, so no headers there.)
const vercelFile = new URL("./vercel.json", import.meta.url);
const headerRules = existsSync(vercelFile)
  ? JSON.parse(readFileSync(vercelFile, "utf8")).headers.map((rule) => ({
      path: new RegExp(`^${rule.source}$`),
      headers: rule.headers.map(({ key, value }) => [key, value.replace(/;\s*upgrade-insecure-requests/, "")]),
    }))
  : [];
const vercelHeaders = {
  name: "vercel-headers",
  configurePreviewServer(server) {
    server.middlewares.use((req, res, next) => {
      const path = req.url.split("?")[0];
      for (const rule of headerRules) if (rule.path.test(path)) for (const [key, value] of rule.headers) res.setHeader(key, value);
      next();
    });
  },
};

// Each page carries its CSS inside it, as a <style>, rather than as <link>s the browser must fetch before
// it can paint anything: one round trip less on a first visit (Lighthouse's render-blocking requests;
// `npm run measure`, docs/runbooks/activity.md). The home page loads more CSS later: the call scheduler and
// the stack grid each ask for the shared CSS they need, by <link>, unless the page has that link already.
// So it keeps its links too, `disabled`: the browser doesn't fetch those, and Vite's loader finds them there
// and doesn't add the same CSS a second time, after the page's own (#379).
const LOADS_MORE = "index.html";
const INLINE_CSS = [LOADS_MORE, "resume-builder/index.html", "resume-builder/account/index.html", "resume-builder/admin/index.html", "english/index.html"];
const clientRoot = fileURLToPath(new URL(".", import.meta.url));
const inlineCss = {
  name: "inline-css",
  apply: "build",
  transformIndexHtml: {
    order: "post",
    handler(html, { filename, bundle }) {
      const page = relative(clientRoot, filename).replaceAll("\\", "/");
      if (!bundle || !INLINE_CSS.includes(page)) return html;
      return html.replace(/<link rel="stylesheet" crossorigin href="\/(assets\/[^"]+\.css)">/g, (_, file) => {
        const source = bundle[file]?.source;
        const css = typeof source === "string" ? source : source && new TextDecoder().decode(source);
        if (!css || css.includes("</style")) throw new Error(`${file} can't be written into ${page}`);
        return `<style>${css}</style>${page === LOADS_MORE ? `<link rel="stylesheet" href="/${file}" disabled>` : ""}`;
      });
    },
  },
};

// The home page's HTML is whole as it arrives (scripts/prerender.js), so its scripts only bring it to life:
// they ask to wait behind what it shows (the HTML, its fonts), rather than share a phone's connection with it.
// Lighthouse, too, counts a script asked for at a high priority as holding the first paint up (#379). The
// other pages are drawn by their scripts, so theirs stay as they are.
const paintFirst = {
  name: "paint-first",
  apply: "build",
  transformIndexHtml: {
    order: "post",
    handler: (html, { filename }) =>
      relative(clientRoot, filename) === "index.html" ? html.replace(/<(script type="module"|link rel="modulepreload") crossorigin/g, '<$1 fetchpriority="low" crossorigin') : html,
  },
};

// The English coach's page fetches the coach itself only once the admin is in (english/English.jsx's
// lazy `import()`), and the home page has lazy imports of its own (the stack grid, the call scheduler).
// Vite sends every lazy import through one helper (`__vitePreload`), which would then come out as a file
// of its own that both pages fetch before they draw: on a phone in `npm run measure` it cost the home
// page's largest paint 0.08 s. So the coach's page gets a helper of its own, built into its script (as
// `Rail.jsx?english` gives it its own rail, #209), and the home page keeps Vite's in its own, as before.
// It only imports: the coach needs no script the page hasn't loaded already but its own file, and the page
// carries its CSS inside it, where Vite's helper, which looks for <link>s, would add the shared CSS a
// second time, after the page's own. The coach brings no CSS of its own: what its parts need is imported
// from the page's main.jsx, so it stays in the page, in order (English.test.jsx checks it; CSS imported
// only from the coach's own files doesn't come out of the build at all).
// Real visits' timings (lib/vitals.js) fetch web-vitals the same way, once the page has painted, on the
// home page, the builder and the sign-in page, each importing its own copy (`vitals.js?home`): each copy
// gets a helper of its own too (web-vitals' file needs nothing loaded before it), or the three pages would
// share Vite's as a file fetched before they draw (#262). The builder's cover letter (Builder.jsx's lazy
// CoverLetter.jsx) gets its own as well: it needs no CSS or script the page hasn't loaded already.
const PRELOAD_HELPER = "\0vite/preload-helper.js";
const COACH_HELPER = "\0english-preload-helper.js";
const BUILDER_HELPER = "\0builder-preload-helper.js";
const VITALS_COPY = /\/src\/lib\/vitals\.js\?(\w+)$/;
const VITALS_HELPER = "\0vitals-preload-helper-";
const coachPreloadHelper = {
  name: "coach-preload-helper",
  apply: "build",
  enforce: "pre",
  resolveId(source, importer) {
    if (source !== PRELOAD_HELPER || !importer) return null;
    const from = importer.replaceAll("\\", "/");
    if (from.includes("/src/english/")) return COACH_HELPER;
    if (from.endsWith("/src/builder/Builder.jsx")) return BUILDER_HELPER;
    const page = VITALS_COPY.exec(from)?.[1];
    return page ? `${VITALS_HELPER}${page}.js` : null;
  },
  load(id) {
    return id === COACH_HELPER || id === BUILDER_HELPER || id.startsWith(VITALS_HELPER) ? "export const __vitePreload = (load) => load();" : null;
  },
};

// The builder's own copies of what the home page shares with it (`PartFailed.jsx?builder`, around the cover
// letter: Builder.jsx): what a copy imports from the site's files is the builder's own copy too
// (`reload.js?builder`, `PartFailed.css?builder`), so none of it becomes a file both pages fetch before they
// draw (#237's lesson). A copy's CSS comes in the builder's own, written into its page.
const BUILDER_COPY = /\?builder$/;
const builderCopies = {
  name: "builder-copies",
  apply: "build",
  enforce: "pre",
  async resolveId(source, importer, options) {
    if (!importer || !BUILDER_COPY.test(importer) || !source.startsWith(".") || source.includes("?")) return null;
    const resolved = await this.resolve(source, importer.replace(BUILDER_COPY, ""), { ...options, skipSelf: true });
    return resolved && !resolved.external && !resolved.id.includes("node_modules") ? `${resolved.id}?builder` : null;
  },
};

// The Work section's activity card is drawn from GitHub's latest activity file, as the build's first step
// (scripts/activity.js) fetched it, in place of the repository's copy (src/data/portfolioActivity.json):
// both passes, the browser's and the pre-render's, read the same file, so they agree, and the card keeps
// its height when the browser swaps in the latest file. Without one (GitHub couldn't be reached), the
// copy stays. `npm start` and the tests always draw the copy.
const latestActivity = {
  name: "latest-activity",
  apply: "build",
  load(id) {
    if (!id.replaceAll("\\", "/").endsWith("/src/data/portfolioActivity.json") || !existsSync(LATEST_ACTIVITY)) return null;
    return readFileSync(LATEST_ACTIVITY, "utf8");
  },
};

export default defineConfig({
  plugins: [react(), publicPages, pageVisits, vercelHeaders, inlineCss, paintFirst, coachPreloadHelper, builderCopies, latestActivity],
  // Keep the REACT_APP_* names already used in .env files and on Vercel.
  envPrefix: ["VITE_", "REACT_APP_"],
  server: {
    port: 3000,
    // Relative /api requests, and /health (the server bar's check), go to the local backend when
    // REACT_APP_BACKEND_URL is unset. By IP: the mock API listens only on 127.0.0.1, and "localhost"
    // can mean ::1 first.
    proxy: { "/api": "http://127.0.0.1:8080", "/health": "http://127.0.0.1:8080" },
  },
  build: {
    outDir: "build",
    // The portfolio, and the resume builder's pages, each with its own bundle: the builder
    // (/resume-builder/), signing in and "My resumes" (/resume-builder/account/), and the admin view
    // (/resume-builder/admin/); and the English coach (/english/). The pre-render step
    // (`vite build --ssr`) has its own entry and ignores these.
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL("./index.html", import.meta.url)),
        builder: fileURLToPath(new URL("./resume-builder/index.html", import.meta.url)),
        account: fileURLToPath(new URL("./resume-builder/account/index.html", import.meta.url)),
        admin: fileURLToPath(new URL("./resume-builder/admin/index.html", import.meta.url)),
        english: fileURLToPath(new URL("./english/index.html", import.meta.url)),
      },
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/setupTests.js",
  },
});
