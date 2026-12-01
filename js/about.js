/*
  Renders about.html from window.SITE.profile, SITE.stories and SITE.toolkit.
  Called by main.js (via window.renderPage) before animations are set up.
*/
window.renderPage = function (h) {
  "use strict";
  var esc = h.esc;
  var profile = window.SITE.profile;
  var stories = window.SITE.stories;

  function fill(sel, html) {
    var el = document.querySelector(sel);
    if (el) el.innerHTML = html;
  }

  fill("[data-bio]", profile.bio.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join(""));

  fill("[data-facts]", (profile.facts || []).map(function (f) { return "<div><dt>" + esc(f[0]) + "</dt><dd>" + esc(f[1]) + "</dd></div>"; }).join(""));

  // Portrait: set profile.portrait = "assets/img/portrait.jpg" in data.js to use a real photo.
  // profile.portraitAlt fades in on hover (tap on phones): the off-camera side.
  var portraitEl = document.querySelector("[data-portrait]");
  if (portraitEl) {
    portraitEl.innerHTML = h.media(profile.portrait, 3, "Your portrait here", "modelling", profile.name) +
      (profile.portraitAlt
        ? '<img class="portrait__alt" src="' + esc(profile.portraitAlt) + '" alt="' + esc(profile.short) + ' backstage on headset" loading="lazy">' +
          '<span class="portrait__tag" data-portrait-tag>On camera <i>/</i> hover for off camera</span>'
        : "");
    if (profile.portraitAlt) {
      var tag = portraitEl.querySelector("[data-portrait-tag]");
      var setTag = function (alt) { tag.innerHTML = alt ? "Off camera <i>/</i> stage manager" : "On camera <i>/</i> " + (matchMedia("(hover: hover)").matches ? "hover" : "tap") + " for off camera"; };
      setTag(false);
      portraitEl.addEventListener("mouseenter", function () { setTag(true); });
      portraitEl.addEventListener("mouseleave", function () { portraitEl.classList.remove("is-alt"); setTag(false); });
      portraitEl.addEventListener("click", function () { setTag(portraitEl.classList.toggle("is-alt")); });
    }
  }

  // "I'm a ___": cycle through profile.roles
  var roleEl = document.querySelector("[data-roles]");
  var roles = profile.roles || [];
  if (roleEl && roles.length > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var ri = 0;
    setInterval(function () {
      roleEl.classList.add("is-out");
      setTimeout(function () {
        ri = (ri + 1) % roles.length;
        roleEl.textContent = roles[ri];
        roleEl.classList.remove("is-out");
      }, 450);
    }, 2400);
  }

  fill(
    "[data-stories]",
    stories
      .map(function (s) {
        return (
          '<a class="story" href="org.html?id=' + encodeURIComponent(s.org || "") + '">' +
          '<span class="story__stat">' + esc(s.stat) + "</span>" +
          '<h3 class="story__title">' + esc(s.title) + "</h3>" +
          '<p class="story__tag">' + esc(s.tag) + "</p>" +
          "<p>" + esc(s.text) + "</p></a>"
        );
      })
      .join("")
  );

  // Experience timeline, from the CV: current roles first, then the most recently finished
  var ended = function (e) { return /present/i.test(e.years) ? 9999 : Number((e.years.match(/\d{4}/g) || [0]).pop()); };
  var began = function (e) { return Number((e.years.match(/\d{4}/) || [0])[0]); };
  var jobs = ((window.SITE.cv || {}).experience || []).slice().sort(function (a, b) { return ended(b) - ended(a) || began(b) - began(a); });
  fill(
    "[data-timeline]",
    jobs
      .map(function (e) {
        return (
          '<li class="tl__item" data-reveal><span class="tl__years">' + esc(e.years) + "</span>" +
          '<details class="tl__card"><summary><span class="tl__org">' + esc(e.org) + '</span><span class="tl__role">' + esc(e.role) + "</span></summary>" +
          "<ul>" + e.points.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul></details></li>"
        );
      })
      .join("")
  );
  // Opening an entry changes the page height: re-measure the scroll animations
  Array.prototype.forEach.call(document.querySelectorAll(".tl__card"), function (d) {
    d.addEventListener("toggle", function () { if (window.ScrollTrigger) window.ScrollTrigger.refresh(); });
  });

  // Toolkit: a card per tool; a group of plain strings (languages) becomes one short line
  var sheet = window.SITE.toolkit
    .map(function (g) {
      var plain = g.items.every(function (t) { return typeof t === "string"; });
      var body = plain
        ? '<p class="tool__line">' + g.items.map(esc).join(" &middot; ") + "</p>"
        : '<ul class="tool__grid">' + g.items.map(function (t) {
            return '<li class="tool"><span class="tool__mono" aria-hidden="true">' + esc(t.mono) + "</span><b>" + esc(t.name) + "</b><span>" + esc(t.use) + "</span></li>";
          }).join("") + "</ul>";
      return '<div class="tool__group" data-reveal><h3 class="tool__name">' + esc(g.group) + "</h3>" + body + "</div>";
    })
    .join("");
  fill("[data-receipt]", '<div class="tool__sheet">' + sheet + "</div>");
};
