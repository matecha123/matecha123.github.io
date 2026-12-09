/* shared behaviour: nav state, anchors, external links */
(function () {
  var path = location.pathname.replace(/\/index\.html$/, "/");
  var isHome = path === "/" || path === "/index.html";

  // works anchor on inner pages goes home first
  document.querySelectorAll('a[href="#works"], a[href="#footer"]').forEach(function (a) {
    if (!isHome) a.setAttribute("href", "/" + a.getAttribute("href"));
  });

  // nav active state follows the current page
  document.querySelectorAll(".nv .card a").forEach(function (a) {
    var href = a.getAttribute("href") || "";
    var target = href.replace(/^\/?#?/, "");
    var here = path.replace(/^\/|\/$/g, "");
    if (target && here.indexOf(target) === 0) {
      a.classList.add("on");
    } else if (target === "works" && isHome) {
      a.classList.add("on");
    } else if (target !== "works") {
      a.classList.remove("on");
    }
    if (target === "works" && !isHome) a.classList.remove("on");
  });

  // keep in-page anchors from being hijcked by the mirror
  document.querySelectorAll('a[href$="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) { e.preventDefault(); });
  });
})();
