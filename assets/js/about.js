/* About — reveal on scroll + ambient shooting stars (home hero language) */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* reveal */
  var items = [].slice.call(document.querySelectorAll(".rv"));
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  /* shooting stars in the hero */
  var hero = document.querySelector(".hero");
  var fx = hero && hero.querySelector(".fx");
  if (!fx || reduce) return;

  var COLORS = [["rgba(190,215,255,.5)", "rgba(160,200,255,.55)"],
                ["rgba(241,222,152,.5)", "rgba(241,222,152,.6)"],
                ["rgba(169,217,207,.5)", "rgba(169,217,207,.6)"],
                ["rgba(201,184,255,.5)", "rgba(201,184,255,.6)"],
                ["rgba(255,184,160,.5)", "rgba(255,184,160,.6)"]];

  function shoot(x, y, big) {
    var c = COLORS[Math.floor(Math.random() * COLORS.length)];
    var w = big ? 320 : 220;
    var ss = document.createElement("div");
    ss.className = "ss" + (big ? " big" : "");
    ss.style.setProperty("--tc", c[0]);
    ss.style.setProperty("--hc", c[1]);
    ss.style.left = (x - w) + "px";
    ss.style.top = (y - 1) + "px";
    ss.style.transform = "rotate(" + (18 + Math.random() * 16) + "deg)";
    var i = document.createElement("i");
    var dur = big ? 1.25 : 0.85 + Math.random() * 0.5;
    i.style.setProperty("--d", dur + "s");
    i.style.setProperty("--dist", (big ? 620 : 360 + Math.random() * 280) + "px");
    ss.appendChild(i);
    fx.appendChild(ss);
    setTimeout(function () { ss.remove(); }, 1900);
  }

  var timer;
  function auto() {
    timer = setTimeout(auto, 5000 + Math.random() * 6000);
    if (document.hidden) return;
    var r = hero.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    shoot(r.width * (0.52 + Math.random() * 0.34), r.height * (0.06 + Math.random() * 0.2), false);
  }
  timer = setTimeout(auto, 1800);
  hero.addEventListener("click", function (e) {
    if (e.target.closest("a, .btn, .orb")) return;
    var r = hero.getBoundingClientRect();
    shoot(e.clientX - r.left, e.clientY - r.top, true);
  });
  window.addEventListener("pagehide", function () { clearTimeout(timer); });
})();
