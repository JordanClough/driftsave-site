// Homepage behaviour and motion. GSAP (self-hosted in vendor/) does the animation.
// Without GSAP, or with reduced motion on, everything is simply shown and still works.
(function () {
  // Made-up game titles with colourful "cover art" gradients for the backdrop wall.
  var titles = [
    "Starfall Odyssey", "Hollow Keep", "Neon Circuit", "Pixel Kart", "Ember Saga", "Tidebound", "Gravewind",
    "Moonlit Harbor", "Iron Drift", "Skyward Isles", "Crimson Lantern", "Frostpeak", "Velvet Heist", "Echo Run",
    "Dust & Thunder", "Paper Kingdoms", "Orbit Garden", "Last Lighthouse", "Rogue Tides", "Copper Coast",
    "Wildroot", "Signal Lost", "Glass Citadel", "Night Market", "Sunken Crown", "Arcbound", "Quiet Forest",
    "Rally Dusk", "Hex Arcade", "Blue Comet", "Lumen", "Driftwood", "Stormline", "Old Kings", "Kite Racer",
    "Coral Depths", "Ashen Vale", "Firefly Road", "Polar Lines", "Hearth Hollow"
  ];
  var palettes = [
    ["#ff6b6b", "#7c2bff"], ["#3ccf8e", "#0b4f6c"], ["#f5b84b", "#c0392b"], ["#7c9bff", "#1b1f5e"],
    ["#ff8ad8", "#4b1d7a"], ["#46d0ff", "#123a7a"], ["#ffd36b", "#2b7a4b"], ["#b18cff", "#2c1650"],
    ["#ff9966", "#5a1a3a"], ["#66e0c2", "#1d3b6e"], ["#e0e6ff", "#4a5ad8"], ["#ff5f6d", "#ffc371"]
  ];
  var wall = document.getElementById("wall");
  if (wall) {
    var i = 0;
    for (var c = 0; c < 11; c++) {
      var col = document.createElement("div");
      col.className = "col";
      for (var r = 0; r < 5; r++, i++) {
        var p = palettes[(i * 5 + c) % palettes.length];
        var t = document.createElement("div");
        t.className = "tile";
        t.setAttribute("data-t", titles[i % titles.length]);
        var angle = (i * 47) % 360;
        t.style.background =
          "radial-gradient(circle at " + (20 + (i * 13) % 60) + "% " + (15 + (i * 29) % 50) + "%, rgba(255,255,255,.35), transparent 45%)," +
          "linear-gradient(" + angle + "deg, " + p[0] + ", " + p[1] + ")";
        col.appendChild(t);
      }
      // A second copy of the tiles lets the column loop without a visible jump.
      Array.from(col.children).forEach(function (t) { col.appendChild(t.cloneNode(true)); });
      wall.appendChild(col);
    }
  }

  // Storage tabs.
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function select(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    if (moveTab) moveTab(tab);
    if (onTab) onTab(document.getElementById(tab.getAttribute("aria-controls")));
  }
  var onTab = null;
  tabs.forEach(function (tab, n) {
    tab.addEventListener("click", function () { select(tab); });
    tab.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      var next = tabs[(n + d + tabs.length) % tabs.length];
      select(next);
      next.focus();
    });
  });

  function $(q, root) { return (root || document).querySelector(q); }
  function $$(q, root) { return Array.from((root || document).querySelectorAll(q)); }

  // A highlight that slides to the chosen item. Returns a function that moves it.
  function slider(box) {
    if (!box) return null;
    var el = document.createElement("span");
    el.className = "slider";
    box.prepend(el);
    box.classList.add("has-slider");
    var current;
    function move(target) {
      current = target;
      if (!target || !target.offsetWidth) { el.style.opacity = 0; return; }
      el.style.opacity = 1;
      el.style.width = target.offsetWidth + "px";
      el.style.height = target.offsetHeight + "px";
      el.style.transform = "translate(" + target.offsetLeft + "px," + target.offsetTop + "px)";
    }
    addEventListener("resize", function () { move(current); });
    return move;
  }
  var moveTab = slider($(".tabs"));
  if (moveTab) moveTab($('.tab[aria-selected="true"]'));

  // The nav highlight follows the section you're reading.
  var nav = $(".nav");
  var sections = ["how", "storage", "features", "faq"].map(function (id) { return document.getElementById(id); }).filter(Boolean);
  if (nav && sections.length) {
    var moveNav = slider(nav);
    var links = $$("a.item:not(.cta)", nav);
    var lastLink;
    var spy = function () {
      var line = innerHeight * 0.4, link = links[0];
      sections.forEach(function (s) {
        if (s.getBoundingClientRect().top <= line) link = $('a[href="#' + s.id + '"]', nav) || link;
      });
      if (link === lastLink) return;
      lastLink = link;
      links.forEach(function (l) {
        l.classList.toggle("active", l === link);
        if (l === link) l.setAttribute("aria-current", "true"); else l.removeAttribute("aria-current");
      });
      moveNav(link);
    };
    addEventListener("scroll", spy, { passive: true });
    spy();
  }

  // Conflict card: choosing one shows what happens to the other.
  var opts = $(".vc-opts");
  if (opts) {
    var result = $(".vc-result");
    $$(".vc-opt", opts).forEach(function (btn, n, all) {
      btn.addEventListener("click", function () {
        opts.classList.add("chosen");
        all.forEach(function (b) {
          var on = b === btn;
          b.setAttribute("aria-pressed", String(on));
          $("em", b).textContent = on ? "You chose this" : b.dataset.keep === "pc" ? "Backed up on this PC" : "Kept as an older version";
        });
        result.textContent = btn.dataset.keep === "pc"
          ? "Uploaded. LAPTOP's saves stay in your cloud as an older version."
          : "Downloaded. This PC's saves were backed up first.";
        if (window.gsap && document.documentElement.classList.contains("motion")) {
          gsap.fromTo(result, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: "power3.out" });
        }
      });
    });
  }

  // Skip list: working switches.
  $$(".vs-sw").forEach(function (sw) {
    sw.addEventListener("click", function () {
      var on = sw.getAttribute("aria-checked") !== "true";
      sw.setAttribute("aria-checked", String(on));
      var note = $("em", sw.parentNode);
      note.textContent = on ? note.dataset.on : note.dataset.off;
    });
  });

  // Light on the card edge under the pointer.
  $$(".fx").forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - r.left + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Motion ---------- */
  var root = document.documentElement;
  if (!window.gsap || !window.ScrollTrigger || !window.SplitText) { root.classList.remove("motion"); return; }
  var toggle = $("#motionToggle");
  if (!toggle) return;
  function remember(on) { try { localStorage.setItem("animations", on ? "on" : "off"); } catch (e) {} }
  toggle.hidden = false;
  if (!root.classList.contains("motion")) {
    $("span", toggle).textContent = "Play animations";
    toggle.addEventListener("click", function () {
      remember(true);
      scrollTo(0, 0);
      location.reload();
    });
    return;
  }
  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.defaults({ ease: "power3.out", duration: 0.8 });

  // Looping scenes run only while they're on screen, and all stop with the pause button.
  var still = false, loops = [];
  function loop(trigger, tl) {
    var item = { tl: tl.pause(), on: false };
    loops.push(item);
    ScrollTrigger.create({
      trigger: trigger, start: "top 85%", end: "bottom 10%",
      onToggle: function (st) {
        item.on = st.isActive;
        if (item.on && !still) tl.play(); else tl.pause();
      }
    });
  }
  toggle.addEventListener("click", function () {
    still = !still;
    remember(!still);
    root.classList.toggle("still", still);
    $("span", toggle).textContent = still ? "Play animations" : "Pause animations";
    loops.forEach(function (l) { if (l.on && !still) l.tl.play(); else l.tl.pause(); });
  });
  ScrollTrigger.create({
    trigger: ".stage", start: "top bottom", end: "bottom top",
    onToggle: function (st) { wall.classList.toggle("idle", !st.isActive); }
  });

  // Hero: the headline rises line by line, then the rest follows.
  var headline = $("#headline");
  headline.classList.remove("grad");
  var split = SplitText.create(headline, { type: "lines", mask: "lines", linesClass: "grad hl" });
  // Give each line its own slice of the headline's gradient, so nothing jumps when the split is undone.
  var slices = split.lines.map(function (line) {
    var r = document.createRange();
    r.selectNodeContents(line);
    var b = r.getBoundingClientRect();
    return { line: line, left: b.left - line.getBoundingClientRect().left, width: b.width };
  });
  var total = slices.reduce(function (sum, s) { return sum + s.width; }, 0), used = 0;
  slices.forEach(function (s) {
    s.line.style.backgroundSize = total + "px 100%";
    s.line.style.backgroundPosition = s.left - used + "px 0";
    s.line.style.backgroundRepeat = "no-repeat";
    used += s.width;
  });
  gsap.set(".hero .wrap > *", { opacity: 1 });
  gsap.timeline()
    .from(split.lines, { yPercent: 110, duration: 1.1, stagger: 0.12, ease: "power4.out" }, 0.1)
    .from(".hero .eyebrow, .hero .lead, .hero .actions, .hero .fine", { y: 18, opacity: 0, stagger: 0.09 }, 0.45)
    .fromTo(".stage", { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 1.2, clearProps: "transform" }, 0.55)
    .add(function () { split.revert(); headline.classList.add("grad"); });

  // The app window starts tipped back and levels out as you scroll to it.
  gsap.fromTo("#demo", { rotateX: 14, scale: 0.97 }, { rotateX: 0, scale: 1, ease: "none", scrollTrigger: { start: 0, end: 420, scrub: 0.6 } });

  // App demo: press Sync all and watch the games finish.
  (function () {
    var demo = $("#demo"), cursor = $(".demo-cursor", demo), btn = $(".app-bar .mini-btn", demo), count = $(".app-bar .grow", demo);
    var rows = $$(".row", demo).slice(0, 2);
    var busy = ["Uploading…", "Downloading…"];
    var before = rows.map(function (r) { var p = $(".pill", r); return { text: p.textContent, cls: p.className }; });
    rows.forEach(function (r) { var b = document.createElement("i"); b.className = "bar"; r.appendChild(b); });
    function setPill(n, text, cls) {
      var p = $(".pill", rows[n]);
      p.textContent = text;
      p.className = cls;
      gsap.fromTo(p, { scale: 0.9, opacity: 0.3 }, { scale: 1, opacity: 1, duration: 0.35, ease: "back.out(2)" });
    }
    function setCount(left) {
      count.textContent = "42 games · " + (42 - left) + " synced" + (left ? " · " + left + " to sync" : "");
      btn.textContent = left ? "Sync all (" + left + ")" : "All synced";
    }
    function px(d) { return function () { return btn.offsetLeft + btn.offsetWidth / 2 + d; }; }
    function py(d) { return function () { return btn.offsetTop + btn.offsetHeight / 2 + d; }; }
    var tl = gsap.timeline({ repeat: -1, repeatDelay: 1.2, delay: 1.2, repeatRefresh: true });
    tl.set(cursor, { x: px(-190), y: py(190) })
      .to(cursor, { opacity: 1, duration: 0.3 }, 0)
      .to(cursor, { x: px(-4), y: py(-2), duration: 1, ease: "power2.inOut" }, 0.1)
      .to([btn, cursor], { scale: 0.9, duration: 0.1, yoyo: true, repeat: 1 }, 1.15)
      .to(cursor, { opacity: 0, duration: 0.4 }, 1.8);
    rows.forEach(function (r, n) {
      var at = 1.4 + n * 0.5, done = at + 1.3 + n * 0.5;
      tl.call(setPill, [n, busy[n], "pill " + (n ? "down" : "up")], at)
        .to($(".act", r), { opacity: 0, width: 0, paddingLeft: 0, paddingRight: 0, duration: 0.4, ease: "power2.inOut" }, at)
        .fromTo($(".bar", r), { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: done - at, ease: "power1.inOut", immediateRender: false }, at)
        .call(setPill, [n, "✓ Synced", "pill ok"], done)
        .call(setCount, [2 - n], done)
        .to($(".bar", r), { opacity: 0, duration: 0.4 }, done);
    });
    tl.call(setCount, [0], 4.4);
    rows.forEach(function (r, n) {
      tl.call(setPill, [n, before[n].text, before[n].cls], 8.4).set($(".act", r), { clearProps: "all" }, 8.4);
    });
    tl.call(setCount, [3], 8.4);
    loop("#demo", tl);
  })();

  // Section headings rise line by line; everything else fades up in small groups.
  $$("section h2.reveal").forEach(function (h) {
    ScrollTrigger.create({
      trigger: h, start: "top 85%", once: true,
      onEnter: function () {
        var sp = SplitText.create(h, { type: "lines", mask: "lines", linesClass: "hl" });
        gsap.set(h, { opacity: 1 });
        gsap.from(sp.lines, { yPercent: 110, duration: 1, stagger: 0.1, ease: "power4.out", onComplete: function () { sp.revert(); } });
      }
    });
  });
  // The questions arrive as one list, not box by box as each crosses the line.
  var questions = $$(".faq details");
  gsap.fromTo(questions, { opacity: 0, y: 16 }, {
    opacity: 1, y: 0, duration: 0.6, stagger: 0.04, clearProps: "transform",
    scrollTrigger: { trigger: ".faq", start: "top 85%", once: true }
  });

  ScrollTrigger.batch(".reveal:not(h2):not(.step):not(details)", {
    start: "top 88%", once: true,
    onEnter: function (els) {
      gsap.fromTo(els, { opacity: 0, y: 32 }, { opacity: 1, y: 0, stagger: 0.08, duration: 0.9, clearProps: "transform" });
    }
  });

  // Steps: card, number, then the line runs on to the next step.
  var wide = matchMedia("(min-width: 901px)").matches;
  $$(".step").forEach(function (step, n) {
    var marker = $(".step-marker", step);
    gsap.set(marker, { "--draw": 0 });
    var tl = gsap.timeline({ delay: wide ? n * 0.45 : 0, scrollTrigger: { trigger: step, start: "top 80%", once: true } });
    tl.fromTo(step, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0)
      .from($(".step-visual", step), { y: 34, duration: 0.9 }, 0)
      .from($("span", marker), { scale: 0, duration: 0.6, ease: "back.out(2.2)" }, 0.25)
      .to(marker, { "--draw": 1, duration: 0.7, ease: "power2.inOut" }, 0.45)
      .from($$(":scope > h3, :scope > p", step), { y: 14, opacity: 0, stagger: 0.07, duration: 0.6 }, 0.35);
    if (n === 0) tl.from($$(".v-google, .v-chips span", step), { scale: 0.7, opacity: 0, stagger: 0.07, duration: 0.5, ease: "back.out(1.8)", clearProps: "all" }, 0.3);
    if (n === 1) {
      var num = { v: 0 }, out = $("#scanCount");
      tl.to(num, { v: 42, duration: 1.4, ease: "power2.out", onUpdate: function () { out.textContent = Math.round(num.v); } }, 0.3)
        .from($$(".v-line", step), { x: -18, opacity: 0, stagger: 0.22, duration: 0.5 }, 0.45);
    }
    if (n === 2) tl.from($$(".v-pc", step), { scale: 0.8, opacity: 0, stagger: 0.25, duration: 0.6, ease: "back.out(1.6)" }, 0.3);
  });

  // Storage: save files drop into whichever folder is picked.
  (function () {
    var names = ["starfall.sav", "slot_01.sav", "profile.dat"], current;
    $$(".provider-art").forEach(function (art) {
      names.forEach(function (name) {
        var d = document.createElement("span");
        d.className = "file";
        d.setAttribute("aria-hidden", "true");
        d.textContent = name;
        art.appendChild(d);
      });
    });
    var scene = gsap.timeline({ repeat: -1, repeatDelay: 1.4 });
    loop(".lineup", scene);
    function load(panel) {
      var art = $(".provider-art", panel), path = $(".path", art), drop = art.offsetHeight - 64;
      scene.clear();
      $$(".file", art).forEach(function (el, n) {
        var t = n * 0.55, side = n - 1;
        scene.fromTo(el, { y: -50, x: side * art.offsetWidth * 0.26, rotate: side * 9, scale: 1, opacity: 0 }, { y: drop * 0.14, rotate: side * 3, opacity: 1, duration: 0.7 }, t)
          .to(el, { y: drop, x: 0, rotate: 0, scale: 0.35, duration: 0.65, ease: "power3.in" }, t + 1)
          .to(el, { opacity: 0, duration: 0.12 }, t + 1.55)
          .to(path, { scale: 1.035, duration: 0.12, yoyo: true, repeat: 1, ease: "power1.out" }, t + 1.62);
      });
    }
    onTab = function (panel) {
      if (panel === current) return;
      current = panel;
      gsap.fromTo(panel, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 });
      gsap.fromTo($$("h3, p, li", panel), { x: -14, opacity: 0 }, { x: 0, opacity: 1, stagger: 0.04, duration: 0.5, clearProps: "all" });
      load(panel);
      scene.time(0);
      if (!still) scene.play();
    };
    current = $(".panel:not([hidden])");
    load(current);
  })();

  // Versions: a new save lands on top and the older ones step back.
  (function () {
    var cards = $$("#versions .vv-card"), ticks = $$("#ticks i"), filled = 6;
    var saves = ["This PC · 48 MB", "LAPTOP · 48 MB", "This PC · 49 MB", "LAPTOP · 51 MB"], turn = 0;
    var spots = [
      { y: 0, scale: 1, opacity: 1, backgroundColor: "#1a1f2b", borderColor: "#2f374b" },
      { y: -20, scale: 0.93, opacity: 1, backgroundColor: "#161b26", borderColor: "#283044" },
      { y: -37, scale: 0.86, opacity: 1, backgroundColor: "#131722", borderColor: "#212838" },
      { y: -50, scale: 0.79, opacity: 0, backgroundColor: "#131722", borderColor: "#212838" }
    ];
    function paint() { ticks.forEach(function (t, n) { gsap.to(t, { opacity: n < filled ? 1 : 0.22, duration: 0.3 }); }); }
    cards.forEach(function (c, n) {
      gsap.set(c, Object.assign({ zIndex: 4 - n }, spots[n]));
      gsap.set(c.children, { opacity: n ? 0 : 1 });
    });
    paint();
    function step() {
      var fresh = cards.pop();
      cards.unshift(fresh);
      turn = (turn + 1) % saves.length;
      $("b", fresh).textContent = "Just now";
      $("em", fresh).textContent = saves[turn];
      gsap.set(fresh.children, { opacity: 1 });
      cards.forEach(function (c, n) {
        gsap.set(c, { zIndex: 4 - n });
        if (!n) return;
        gsap.to(c, Object.assign({ duration: 0.8 }, spots[n]));
        gsap.to(c.children, { opacity: 0, duration: 0.35 });
      });
      gsap.fromTo(fresh, { y: 46, scale: 1.04, opacity: 0, backgroundColor: spots[0].backgroundColor, borderColor: "#7c9bff" }, Object.assign({ duration: 0.8 }, spots[0]));
      if (filled < 10) { filled++; paint(); }
      gsap.fromTo(ticks[filled - 1], { scaleY: 2.4 }, { scaleY: 1, duration: 0.6 });
    }
    loop("#versions", gsap.timeline({ repeat: -1 }).to({}, { duration: 1.9 }).call(step).to({}, { duration: 0.5 }));
  })();

  // Emulators: a scan passes over and each one lights up as it's found.
  (function () {
    var box = $("#emu"), chips = $$(".ve-grid span", box), beam = $(".ve-beam", box);
    var tl = gsap.timeline({ repeat: -1, repeatDelay: 0.4, repeatRefresh: true });
    tl.to(chips, { color: "#8b94a7", borderColor: "#262d3d", backgroundColor: "#141824", duration: 0.5 }, 0)
      .fromTo(beam, { x: 0, opacity: 1 }, { x: function () { return box.offsetWidth + 90; }, duration: 2.2, ease: "none" }, 0.5);
    chips.forEach(function (c, n) {
      var at = 0.5 + 2.2 * (0.22 + (n % 3) * 0.22);
      tl.to(c, { color: "#f2f4f8", borderColor: "#5a6aa3", backgroundColor: "#1f2740", duration: 0.3 }, at)
        .to(c, { scale: 1.05, duration: 0.16, yoyo: true, repeat: 1, ease: "power1.out" }, at);
    });
    tl.to({}, { duration: 2.6 });
    loop(box, tl);
  })();

  // Private: saves travel straight from the PC to the cloud.
  (function () {
    var wire = $(".vp-wire"), tl = gsap.timeline({ repeat: -1, repeatRefresh: true });
    $$("i", wire).forEach(function (d, n) {
      tl.fromTo(d, { x: 0 }, { x: function () { return wire.offsetWidth - 8; }, duration: 1.6, ease: "power1.inOut" }, n * 0.7)
        .to(d, { opacity: 1, duration: 0.25 }, n * 0.7)
        .to(d, { opacity: 0, duration: 0.25 }, n * 0.7 + 1.35);
    });
    loop("#private", tl);
  })();

  // Numbers count up once.
  $$("[data-count]").forEach(function (el) {
    var to = Number(el.dataset.count), o = { v: 0 };
    ScrollTrigger.create({
      trigger: el, start: "top 92%", once: true,
      onEnter: function () {
        gsap.to(o, { v: to, duration: 1.5, ease: "power2.out", onUpdate: function () { el.textContent = Math.round(o.v).toLocaleString("en-US"); } });
      }
    });
  });

  gsap.from(".final img", { y: 26, rotate: -10, scale: 0.8, duration: 1.1, ease: "back.out(1.8)", scrollTrigger: { trigger: ".final", start: "top 75%", once: true } });
})();
