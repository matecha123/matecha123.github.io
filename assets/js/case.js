/* case / about pages: table-of-contents follow + reveal fallback */
(function () {
  "use strict";

  // --- table of contents: highlight the chapter being read, move the hand
  var toc = document.querySelector(".toc");
  if (toc) {
    var links = Array.prototype.slice.call(toc.querySelectorAll("li a"));
    var hand = toc.querySelector(".hand");
    var targets = links.map(function (a) {
      var id = (a.getAttribute("href") || "").replace("#", "");
      return id ? document.getElementById(id) : null;
    });
    var tick = null;
    function update() {
      var y = window.scrollY + Math.round(window.innerHeight * 0.22);
      var idx = 0;
      targets.forEach(function (el, i) {
        if (el && el.getBoundingClientRect().top + window.scrollY <= y) idx = i;
      });
      links.forEach(function (a, i) { a.classList.toggle("on", i === idx); });
      if (hand) hand.style.transform = "translateY(" + idx * 33 + "px)";
    }
    function onScroll() {
      if (tick) return;
      tick = requestAnimationFrame(function () { tick = null; update(); });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update);
    update();
  }
})();
