// A visit to one of public/'s own pages, counted as lib/vitals.js counts the others': once, as the visitor
// leaves, the page sends how fast it showed and answered, which page it is, and a phone or a desktop. Nothing
// about the visitor. Those pages aren't bundled, so this is a plain script: the build puts Google's web-vitals
// before it, as one file (/visits.js: vite.config.js), and the page asks for it after its own content:
//   <script src="/visits.js" data-page="freelance" defer></script>
// A test keeps the visitors it leaves out, the phone's width and the API the same as lib/vitals.js's.
(function () {
  var page = document.currentScript && document.currentScript.getAttribute("data-page");
  var NOT_A_VISITOR = /HeadlessChrome|Chrome-Lighthouse|Lighthouse|PageSpeed|bot\b|crawler|spider/i;
  if (!page || !window.webVitals || !navigator.sendBeacon || navigator.webdriver || NOT_A_VISITOR.test(navigator.userAgent)) return;
  if (/^(localhost|127\.)/.test(location.hostname) && !window.VISITS_API) return; // my own machine: not a visit
  var timings = {}, sent = false;
  function send() {
    if (sent || !Object.keys(timings).length) return;
    sent = true;
    var visit = Object.assign({ page: page, device: matchMedia("(max-width: 767px)").matches ? "mobile" : "desktop" }, timings);
    try {
      navigator.sendBeacon((window.VISITS_API || "https://portfolio-backend-ie6f.onrender.com") + "/api/v1/portfolio/vitals", new Blob([JSON.stringify(visit)], { type: "text/plain" }));
    } catch {
      // a browser that refuses it: one visit lost, nothing else
    }
  }
  ["onLCP", "onINP", "onCLS", "onFCP", "onTTFB"].forEach(function (watch) {
    window.webVitals[watch](function (m) {
      timings[m.name.toLowerCase()] = m.name === "CLS" ? Math.round(m.value * 1000) / 1000 : Math.round(m.value);
    });
  });
  // after the library's own listeners, so the last values are in; not on "pagehide", which comes before them
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") send(); });
})();
