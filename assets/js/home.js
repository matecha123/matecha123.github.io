/* ============================================================
   Mila Park — 우주 전시장 (hero orbit, works gallery, wordmark)
   Vanilla port of the Framer code components.
   ============================================================ */
(function () {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var norm = function (v) { return Math.min(1, Math.max(0, v)); };

  /* ---------- rocket state (flame / legs / open dome) ---------- */
  function rocketState(p) {
    var t = norm(p / 0.8);
    var e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    var flame = p <= 0.001 ? 0.6 : t >= 1 ? 0 : t < 0.85 ? 1.4 : 1.4 * (1 - (t - 0.85) / 0.15);
    var legs = norm((p - 0.55) / 0.25);
    var open = p > 0.84;
    var a = norm((p - 0.84) / 0.16);
    return { e: e, flame: flame, legs: legs, open: open, step: a * a * (3 - 2 * a) };
  }

  function applyState(root, st) {
    if (!root) return;
    var fl = root.querySelector(".fl");
    var lg = root.querySelector(".lg");
    var dO = root.querySelector(".dO");
    var dC = root.querySelector(".dC");
    if (fl) { fl.style.transform = "scaleY(" + st.flame + ")"; fl.style.opacity = st.flame > 0.02 ? "1" : "0"; }
    if (lg) { lg.style.transform = "scaleY(" + st.legs + ")"; lg.style.opacity = st.legs > 0.02 ? "1" : "0"; }
    if (dO) dO.style.display = st.open ? "" : "none";
    if (dC) dC.style.display = st.open ? "none" : "";
  }

  /* ---------- shooting stars ---------- */
  var COLORS = [
    ["rgba(190,215,255,.5)", "rgba(160,200,255,.55)"],
    ["rgba(241,222,152,.5)", "rgba(241,222,152,.6)"],
    ["rgba(169,217,207,.5)", "rgba(169,217,207,.6)"],
    ["rgba(201,184,255,.5)", "rgba(201,184,255,.6)"],
    ["rgba(255,184,160,.5)", "rgba(255,184,160,.6)"]
  ];

  function shoot(layer, x, y, big) {
    if (!layer) return;
    var c = COLORS[Math.floor(Math.random() * COLORS.length)];
    var w = big ? 320 : 220;
    var ss = document.createElement("div");
    ss.className = big ? "ss big" : "ss";
    ss.style.setProperty("--tc", c[0]);
    ss.style.setProperty("--hc", c[1]);
    ss.style.setProperty("--hc2", c[1].replace(/[\d.]+\)$/, ".2)"));
    ss.style.left = (x - w) + "px";
    ss.style.top = (y - 1) + "px";
    var rot = 18 + Math.random() * 16;
    ss.style.transform = "rotate(" + rot + "deg)";
    var i = document.createElement("i");
    var dur = big ? 1.25 : 0.85 + Math.random() * 0.5;
    var dist = big ? 620 : 360 + Math.random() * 280;
    i.style.setProperty("--d", dur + "s");
    i.style.setProperty("--dist", dist + "px");
    ss.appendChild(i);
    layer.appendChild(ss);
    setTimeout(function () { ss.remove(); }, 1900);
    /* trailing glow dots */
    var rad = (rot * Math.PI) / 180;
    var n = big ? 12 : 6;
    for (var k = 1; k <= n; k++) {
      var f = k / (n + 1);
      var g = document.createElement("div");
      g.className = "gl";
      g.style.setProperty("--hc", c[1]);
      g.style.left = (x + Math.cos(rad) * dist * f * 0.72 + (Math.random() - 0.5) * 10) + "px";
      g.style.top = (y + Math.sin(rad) * dist * f * 0.72 + (Math.random() - 0.5) * 10) + "px";
      g.style.animationDelay = (dur * f * 0.72) + "s";
      layer.appendChild(g);
      (function (el, ms) { setTimeout(function () { el.remove(); }, ms); })(g, (dur * f * 0.72 + 1.4) * 1000);
    }
  }

  /* ============================================================
     HERO
     ============================================================ */
  var SATS = [
    ["AI Product Design", 198, "#A9D9CF", 20],
    ["AI Content Design", 292, "#F1DE98", 16],
    ["Global Marketing", 8, "#C9B8F0", 22],
    ["K-beauty", 112, "#FFB8A0", 24]
  ];
  var ROT = (-8 * Math.PI) / 180;
  var ORBIT_W = 1000;
  var ORBIT_Y = 45;

  function initHero() {
    var hs = document.querySelector(".hs");
    if (!hs) return null;
    var ring = hs.querySelector(".ring");
    var satEls = Array.prototype.slice.call(hs.querySelectorAll(".sat"));
    var layers = Array.prototype.slice.call(hs.querySelectorAll(".lay"));
    var fx = hs.querySelector(".fx");
    var cue = hs.querySelector(".cue");
    var rkA = hs.querySelector(".rkA");
    var rk = rkA ? rkA.querySelector(".rk") : null;
    var t0 = performance.now();

    var para = [5, 12, 22];
    hs.addEventListener("mousemove", function (e) {
      var r = hs.getBoundingClientRect();
      var nx = (e.clientX - r.left) / r.width - 0.5;
      var ny = (e.clientY - r.top) / r.height - 0.5;
      layers.forEach(function (el, i) {
        el.style.transform = "translate3d(" + (-nx * para[i]) + "px," + (-ny * para[i]) + "px,0)";
      });
    });

    // auto shooting star, and on a click over empty sky
    var autoTimer;
    function auto() {
      autoTimer = setTimeout(auto, 5000 + Math.random() * 5000);
      if (reduce || document.hidden) return;
      var r = hs.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      shoot(fx, r.width * (0.55 + Math.random() * 0.35), r.height * (0.06 + Math.random() * 0.18), false);
    }
    autoTimer = setTimeout(auto, 1600);
    hs.addEventListener("click", function (e) {
      if (e.target.closest("a, .sat, .cue")) return;
      var r = hs.getBoundingClientRect();
      shoot(fx, e.clientX - r.left, e.clientY - r.top, true);
    });

    function frame() {
      var W = hs.clientWidth;
      var H = hs.clientHeight;
      if (!W) return;
      var mobile = W < 760;
      var l = mobile ? W * 0.42 : Math.max(240, Math.min(ORBIT_W / 2, W / 2 - 210));
      var u = l * 0.264;
      var cx = W / 2;
      var cy = (H * ORBIT_Y) / 100;
      if (ring) {
        ring.style.width = l * 2 + "px";
        ring.style.height = u * 2 + "px";
        ring.style.transform = "translate(" + (cx - l) + "px," + (cy - u) + "px) rotate(-8deg)";
      }
      var t = reduce ? 0 : (performance.now() - t0) / 1000;
      satEls.forEach(function (el, i) {
        var ang = (SATS[i][1] * Math.PI) / 180 + 0.05 * Math.sin(t * 0.35 + i * 1.7);
        var rx = l * Math.cos(ang);
        var ry = u * Math.sin(ang);
        var x = cx + rx * Math.cos(ROT) - ry * Math.sin(ROT);
        var y = cy + rx * Math.sin(ROT) + ry * Math.cos(ROT);
        var half = SATS[i][3] / 2;
        var isLeft = el.classList.contains("l");
        el.style.transform =
          "translate(" + (isLeft ? x + half - el.offsetWidth : x - half) + "px," + (y - el.offsetHeight / 2) + "px)";
      });

      var rect = hs.getBoundingClientRect();
      if (cue) cue.style.opacity = String(Math.max(0, 1 + rect.top / (rect.height * 0.25)));

      if (rk && !mobile) {
        var p = norm(1 - rect.bottom / innerHeight);
        var st = rocketState(p);
        var vw = document.documentElement.clientWidth;
        var base = { x: vw / 2 + 162, y: innerHeight - 128 };
        var dock = document.querySelector(".sg .dock");
        var target = base;
        if (dock) {
          var dr = dock.getBoundingClientRect();
          if (dr.width) target = { x: dr.left + dr.width / 2, y: dr.top + dr.height / 2 };
        }
        var X = base.x + (target.x - base.x) * st.e;
        var Y = base.y + (target.y - base.y) * st.e;
        var scale = 1 + (150 / 84 - 1) * st.e;
        rk.style.transform = "none";
        var cur = rk.getBoundingClientRect();
        rk.style.transform =
          "translate3d(" + (X - (cur.left + cur.width / 2)) + "px," + (Y - (cur.top + cur.height / 2)) + "px,0) scale(" + scale + ")";
        applyState(rk, st);
      }
    }

    return {
      frame: frame,
      destroy: function () { clearTimeout(autoTimer); }
    };
  }

  /* ============================================================
     WORKS GALLERY  (.sg)
     ============================================================ */
  function initGallery() {
    var sg = document.querySelector(".sg");
    if (!sg) return null;
    var stick = sg.querySelector(".stick");
    var track = sg.querySelector(".track");
    var sky = Array.prototype.slice.call(sg.querySelectorAll(".sky i"));
    var bar = sg.querySelector(".bar i");
    var cur = sg.querySelector(".cur");
    var fx = sg.querySelector(".fx");
    var intro = sg.querySelector(".intro");
    var dock = sg.querySelector(".dock");
    var rk = dock ? dock.querySelector(".rk") : null;
    var girl = sg.querySelector(".girl");
    var gin = girl ? girl.querySelector(".gin") : null;

    var travel = 0;
    var curX = 0;
    var wasOpen = false;

    // sticky inside framer's overflow:hidden wrappers -> use clip so it can pin
    (function fixOverflow() {
      var el = sg.parentElement;
      while (el && el !== document.body) {
        var cs = getComputedStyle(el);
        if (cs.overflowX === "hidden") el.style.overflowX = "clip";
        if (cs.overflowY === "hidden") el.style.overflowY = "clip";
        el = el.parentElement;
      }
    })();

    function measure() {
      if (!track) return;
      travel = innerWidth <= 760 ? 0 : innerHeight + Math.max(0, track.scrollWidth - innerWidth);
      sg.style.height = travel ? travel + "px" : "";
    }

    function frame() {
      if (!sg || !track || !stick) return;
      if (innerWidth <= 760) {
        if (curX) { track.style.transform = ""; if (bar) bar.style.left = ""; curX = 0; }
        sky.forEach(function (el) { el.style.transform = ""; });
        return;
      }
      var vh = innerHeight;
      var r = sg.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var span = Math.max(1, sg.offsetHeight - vh);
      var y = Math.min(span, Math.max(0, -r.top));
      var overflow = Math.max(0, track.scrollWidth - innerWidth);
      var k = (y / span) * overflow;
      curX = reduce ? k : curX + (k - curX) * 0.3;
      if (Math.abs(k - curX) < 0.1) curX = k;
      track.style.transform = "translate3d(" + -curX + "px,0,0)";

      var factors = [0.04, 0.1, 0.22];
      for (var i = 0; i < sky.length; i++) sky[i].style.transform = "translate3d(" + -curX * factors[i] + "px,0,0)";
      if (bar) bar.style.left = "calc(" + (overflow ? (curX / overflow) * 100 : 0) + "% - 4px)";

      // rocket flight into the dock + landing squash
      if (rk && dock) {
        var e = reduce ? 1 : norm(1 - r.top / vh);
        var st = rocketState(e);
        var base = { x: document.documentElement.clientWidth / 2 + 162, y: vh - 128 };
        var dr = dock.getBoundingClientRect();
        var tx = dr.left + dr.width / 2;
        var ty = dr.top + dr.height / 2;
        var X = base.x + (tx - base.x) * st.e;
        var Y = base.y + (ty - base.y) * st.e;
        var scale = 84 / 150 + (1 - 84 / 150) * st.e;
        rk.style.transform = "none";
        var rrect = rk.getBoundingClientRect();
        rk.style.transform =
          st.e >= 1 ? "" : "translate3d(" + (X - (rrect.left + rrect.width / 2)) + "px," + (Y - (rrect.top + rrect.height / 2)) + "px,0) scale(" + scale + ")";
        applyState(rk, st);
        if (st.e >= 1 && !wasOpen) {
          wasOpen = true;
          if (!reduce) squash(rk);
        } else if (st.e < 0.9) wasOpen = false;

        if (gin) {
          var step = st.step;
          var dx = dock.offsetLeft + dock.offsetWidth / 2 - (girl.offsetLeft + girl.offsetWidth / 2);
          var dy = dock.offsetTop + dock.offsetHeight * 0.55 - (girl.offsetTop + girl.offsetHeight * 0.5);
          gin.style.opacity = String(step);
          gin.style.transform = step >= 1 ? "" : "translate3d(" + dx * (1 - step) + "px," + dy * (1 - step) + "px,0) scale(" + (0.35 + 0.65 * step) + ")";
          var sign = gin.querySelector(".sign");
          if (sign) sign.style.opacity = String(norm((step - 0.8) / 0.2));
        }
      }
    }

    function squash(el) {
      el.animate(
        [
          { transform: "none" },
          { transform: "scale(1.14,.84)", offset: 0.22 },
          { transform: "translateY(-16px) scale(.94,1.08)", offset: 0.5 },
          { transform: "scale(1.05,.95)", offset: 0.78 },
          { transform: "none" }
        ],
        { duration: 760, easing: "ease-out" }
      );
    }

    // cursor bubble
    if (stick && cur && !("ontouchstart" in window)) {
      stick.addEventListener("mousemove", function (e) {
        var r = stick.getBoundingClientRect();
        cur.style.transform = "translate3d(" + (e.clientX - r.left) + "px," + (e.clientY - r.top) + "px,0)";
        var work = e.target.closest ? e.target.closest(".work") : null;
        if (work) {
          cur.style.setProperty("--c", work.style.getPropertyValue("--c"));
          var span = cur.firstElementChild;
          var cta = work.dataset.cta || "";
          if (span && span.textContent !== cta) span.textContent = cta;
          cur.classList.add("on");
        } else cur.classList.remove("on");
      });
      stick.addEventListener("mouseleave", function () { cur.classList.remove("on"); });
    }

    // click on empty sky: spark, ring, rays + shooting stars
    if (stick && fx) {
      stick.addEventListener("click", function (e) {
        if (e.target.closest("a")) return;
        var r = fx.getBoundingClientRect();
        var x = e.clientX - r.left;
        var y = e.clientY - r.top;
        var spark = document.createElement("div");
        spark.className = "spark";
        spark.style.left = x + "px";
        spark.style.top = y + "px";
        fx.appendChild(spark);
        setTimeout(function () { spark.remove(); }, 900);
        var ring = document.createElement("div");
        ring.className = "ring";
        ring.style.left = x + "px";
        ring.style.top = y + "px";
        fx.appendChild(ring);
        setTimeout(function () { ring.remove(); }, 1000);
        for (var i = 0; i < 8; i++) {
          var ray = document.createElement("div");
          ray.className = "ray";
          ray.style.left = x + "px";
          ray.style.top = y + "px";
          ray.style.setProperty("--a", i * 45 + 22 + "deg");
          fx.appendChild(ray);
          (function (el) { setTimeout(function () { el.remove(); }, 800); })(ray);
        }
        shoot(fx, x, y, true);
        setTimeout(function () { shoot(fx, x - 60 - Math.random() * 60, y - 40 - Math.random() * 40); }, 150);
        setTimeout(function () { shoot(fx, x + 40 + Math.random() * 60, y - 70 - Math.random() * 40); }, 300);
        setTimeout(function () { shoot(fx, x - 140 - Math.random() * 80, y - 20 - Math.random() * 60); }, 460);
        setTimeout(function () { shoot(fx, x + 120 + Math.random() * 80, y - 120 - Math.random() * 40); }, 620);
      });
    }

    // ambient shooting stars
    var autoTimer;
    function auto() {
      autoTimer = setTimeout(auto, 2200 + Math.random() * 2800);
      if (reduce || !fx || document.hidden) return;
      var r = fx.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      shoot(fx, r.width * (0.2 + Math.random() * 0.7), r.height * (0.03 + Math.random() * 0.29), false);
    }
    autoTimer = setTimeout(auto, 1200);

    return {
      measure: measure,
      frame: frame,
      destroy: function () { clearTimeout(autoTimer); }
    };
  }

  /* ============================================================
     WORDMARK hover reveal
     ============================================================ */
  function initWordmark() {
    document.querySelectorAll(".framer-4ixwra a").forEach(function (a) {
      var wrap = a.parentElement;
      if (!wrap) return;
      var ghost = wrap.querySelectorAll("span > span")[0];
      var img = wrap.querySelectorAll("span > span")[1];
      var on = function (e) {
        var r = wrap.getBoundingClientRect();
        var x = e.clientX - r.left;
        var y = e.clientY - r.top;
        if (ghost) {
          ghost.style.clipPath = "circle(130px at " + x + "px " + y + "px)";
          ghost.style.opacity = "1";
        }
        if (img) {
          img.style.transform = "translate(" + x + "px," + y + "px)";
          img.style.opacity = "1";
        }
      };
      var off = function () {
        if (ghost) ghost.style.opacity = "0";
        if (img) img.style.opacity = "0";
      };
      wrap.addEventListener("mousemove", on);
      wrap.addEventListener("mouseleave", off);
    });
  }

  /* ============================================================
     boot
     ============================================================ */
  function boot() {
    var hero = initHero();
    var gal = initGallery();
    initWordmark();

    function loop() {
      if (hero) hero.frame();
      if (gal) gal.frame();
      requestAnimationFrame(loop);
    }
    if (gal) {
      gal.measure();
      window.addEventListener("resize", gal.measure);
      window.addEventListener("load", gal.measure);
      setTimeout(gal.measure, 800);
    }
    requestAnimationFrame(loop);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
