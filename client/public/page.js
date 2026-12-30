// What the site's plain pages share (privacy, terms, and the one for a wrong address): the theme button, and
// the part being read marked in "On this page". They read the same without it: the button stays unseen, and
// the links there are plain links.
(function () {
  "use strict";
  var root = document.documentElement;
  var light = function () {
    return root.getAttribute("data-theme") === "light";
  };

  // The theme, saved like the rest of the site's
  var button = document.getElementById("theme");
  if (button) {
    var label = function () {
      button.setAttribute("aria-label", "Switch to " + (light() ? "dark" : "light") + " theme");
    };
    label();
    button.hidden = false;
    button.addEventListener("click", function () {
      var next = light() ? "dark" : "light";
      root.setAttribute("data-theme", next);
      document.querySelector('meta[name="theme-color"]').setAttribute("content", next === "light" ? "#f3f0e8" : "#0a0a0c");
      try {
        localStorage.setItem("theme", next);
      } catch {
        /* storage blocked: this page alone changes */
      }
      label();
    });
  }

  // "On this page": the part being read is the last one whose top has reached the top of the window, or near
  // it (a pressed link stops 28 px short of it)
  var links = [].slice.call(document.querySelectorAll('.toc a[href^="#"]'));
  if (!links.length) return;
  var ids = links.map(function (a) {
    return a.getAttribute("href").slice(1);
  });
  var tops = function () {
    return ids.map(function (id) {
      return document.getElementById(id).getBoundingClientRect().top;
    });
  };
  var waiting = false;
  var mark = function () {
    waiting = false;
    var top = tops();
    var at = 0;
    top.forEach(function (y, i) {
      if (y <= 110) at = i;
    });
    // The one whose link was pressed, while it's still up there: a part's first item can be there with it. And
    // at the end of the page, where the last parts are all in view and can't come up any further: the pressed
    // one, or the last.
    var pressed = ids.indexOf(window.location.hash.slice(1));
    var atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= root.scrollHeight - 2;
    if (atEnd) at = pressed >= at && top[pressed] < window.innerHeight ? pressed : ids.length - 1;
    else if (pressed >= 0 && top[pressed] >= 0 && top[pressed] <= 110) at = pressed;
    links.forEach(function (a, i) {
      if (i === at) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  };
  var soon = function () {
    if (waiting) return;
    waiting = true;
    window.requestAnimationFrame(mark);
  };
  window.addEventListener("scroll", soon, { passive: true });
  window.addEventListener("resize", soon);
  window.addEventListener("hashchange", soon);
  mark();
})();
