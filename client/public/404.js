// The page for a wrong address (404.html): shows the address that was asked for, and offers the page it was
// probably meant to be. Without this script the page still says where everything is.
(function () {
  "use strict";

  // [address, its name, the words people type for it]
  var PLACES = [
    ["/#work", "Work", "work works project projects portfolio apps casestudies"],
    ["/#about", "About", "about aboutme me bio who"],
    ["/#journey", "Journey", "journey experience career timeline history jobs"],
    ["/#stack", "Stack", "stack skills skill tools tech technologies"],
    ["/#certificates", "Certificates", "certificates certificate certs certifications recommendation"],
    ["/#contact", "Contact", "contact contactme contactus email message letstalk"],
    ["/#schedule", "Schedule a call", "schedule scheduleacall call calls book booking meet meeting calendar"],
    ["/freelance/", "Freelance", "freelance freelancer freelancing hire hireme services service pricing prices price clients agents"],
    ["/resume-builder/", "Resume builder", "resumebuilder builder resumemaker cvbuilder cvmaker ats templates coverletter"],
    ["/resume-builder/account/", "Sign in", "account login signin logon myresumes"],
    ["/resume", "My resume", "resume resumepdf cv curriculumvitae ankitdimriresume"],
    ["/brain-map/", "Brain map", "brainmap brain map mindmap"],
    ["/privacy/", "Privacy", "privacy privacypolicy cookies gdpr"],
    ["/terms/", "Terms", "terms termsofservice termsandconditions tos refund refunds"],
  ];

  var plain = function (words) {
    return words.toLowerCase().replace(/[^a-z0-9]/g, "");
  };

  // How many slips of the finger apart two words are: a letter added, left out, changed, or two swapped
  var apart = function (a, b) {
    var before = null;
    var last = [];
    var j;
    for (j = 0; j <= b.length; j += 1) last[j] = j;
    for (var i = 1; i <= a.length; i += 1) {
      var row = [i];
      for (j = 1; j <= b.length; j += 1) {
        var same = a[i - 1] === b[j - 1] ? 0 : 1;
        row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + same);
        if (before && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
      }
      before = last;
      last = row;
    }
    return last[b.length];
  };
  // A short word has to be right, or nearly; a long one can be further off
  var allowed = function (word) {
    return word.length < 4 ? 0 : word.length < 6 ? 1 : word.length < 9 ? 2 : 3;
  };

  // The place closest to an address: by its last part, then the one before ("/projects/wallet": Work)
  var closest = function (path) {
    var parts = path.replace(/\.[a-z0-9]{2,5}$/i, "").split("/").map(plain).filter(Boolean).reverse();
    for (var p = 0; p < parts.length; p += 1) {
      var best = null;
      var least = allowed(parts[p]) + 1;
      PLACES.forEach(function (place) {
        place[2].split(" ").forEach(function (word) {
          var n = parts[p] === word ? 0 : Math.abs(parts[p].length - word.length) < least ? apart(parts[p], word) : least;
          if (n < least) {
            least = n;
            best = place;
          }
        });
      });
      if (best) return best;
    }
    return null;
  };

  var asked = window.location.pathname;
  try {
    asked = decodeURIComponent(asked);
  } catch {
    /* a stray % in it: shown as it came */
  }
  var quoted = function (address) {
    return '"' + (address.length > 24 ? address.slice(0, 23) + "…" : address) + '"';
  };
  document.getElementById("asked").textContent = quoted(asked);

  var place = closest(asked);
  if (!place) return;
  document.getElementById("hint").textContent = "Did you mean " + place[1] + "?";
  document.getElementById("so").textContent = "// so, the closest one";
  document.getElementById("next").textContent = quoted(place[0]);
  var go = document.getElementById("go");
  go.href = place[0];
  go.firstChild.textContent = "Go to " + place[1] + " ";
  document.getElementById("back").hidden = false;
})();
