// Journey section on the About page: career steps on the left, a brain
// circuit of courses on the right (built here as SVG from #jr-data), and the
// certificate viewer. Opening a step lights the courses it drew on; clicking a
// course shows where it was used; the spark sends a pulse through the circuit.
(function () {
  "use strict";

  var root = document.getElementById("jr");
  if (!root) return;
  var data = JSON.parse(document.getElementById("jr-data").textContent);
  var courses = data.courses;
  var steps = data.steps;
  var byId = {};
  courses.forEach(function (c) { byId[c.id] = c; });

  var SVGNS = "http://www.w3.org/2000/svg";
  var COLOR = {
    maths: "var(--strand-maths)",
    programming: "var(--strand-programming)",
    brain: "var(--strand-brain)",
  };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- geometry (the drawing is 680 x 470 and scales with its column) -------
  var W = 680, H = 470;
  var JX = 320, JY = 380, BY = 414;           // junction and battery
  var SPINE = { maths: 100, programming: 320, brain: 520 };
  var LANE_END = { maths: 300, programming: 512, brain: 678 };
  var TOP = { maths: 140, programming: 80, brain: 260 };
  var BOTTOM = 346;
  var CHAR = 6.7;                             // width of one 11px mono character

  function el(name, attrs, parent) {
    var n = document.createElementNS(SVGNS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  function wrap(text, width) {
    var lines = [], cur = "";
    text.split(" ").forEach(function (w) {
      var next = cur ? cur + " " + w : w;
      if (cur && next.length * CHAR > width) { lines.push(cur); cur = w; }
      else cur = next;
    });
    if (cur) lines.push(cur);
    return lines;
  }

  var svg, nodes = {}, wires = [];
  var circuitBox = document.getElementById("jr-circuit");

  function build() {
    svg = el("svg", { viewBox: "0 0 " + W + " " + H, class: "jr-svg" });
    el("path", {
      class: "jr-outline",
      d: "M340 40 C270 8 130 16 82 86 C36 150 40 262 72 322 C96 372 180 398 250 388 C285 398 318 394 340 388 C362 394 395 398 430 388 C500 398 584 372 608 322 C640 262 644 150 598 86 C550 16 410 8 340 40 Z",
    }, svg);
    el("path", {
      class: "jr-folds",
      d: "M120 120 C150 105 175 128 200 112 M470 98 C500 84 520 108 556 96 M95 230 C118 214 132 246 158 228 M560 180 C588 166 606 194 634 178 M230 70 C252 58 270 80 290 66",
    }, svg);

    var wireLayer = el("g", {}, svg);
    var nodeLayer = el("g", {}, svg);

    // kind: "stub" (node to spine), "spine" (a strand's wiring) or "battery"
    function wire(x1, y1, x2, y2, strand, delay, kind) {
      var w = el("line", { x1: x1, y1: y1, x2: x2, y2: y2, class: "jr-wire" }, wireLayer);
      w.style.setProperty("--c", strand ? COLOR[strand] : "var(--rt-hi)");
      w.style.setProperty("--d", delay + "ms");
      wires.push({ el: w, strand: strand, kind: kind });
      return w;
    }

    // place the courses of each strand up their spine, oldest at the bottom
    var tops = {};
    ["maths", "programming", "brain"].forEach(function (s) {
      var list = courses.filter(function (c) { return c.strand === s; });
      if (!list.length) return;
      var n = list.length;
      var step = n > 1 ? Math.min(60, (BOTTOM - TOP[s]) / (n - 1)) : 0;
      list.forEach(function (c, i) {
        var y = Math.round(BOTTOM - i * step);
        var x = SPINE[s] + (i % 2 === 0 ? 16 : 38);
        var delay = Math.round((Math.abs(x - JX) + (BY - y)) * 2.2);
        var stub = wire(SPINE[s], y, x, y, s, delay - 60, "stub");

        var g = el("g", { class: "jr-node", tabindex: "0", role: "button", "aria-pressed": "false", "data-id": c.id }, nodeLayer);
        g.style.setProperty("--c", COLOR[s]);
        g.style.setProperty("--d", delay + "ms");
        el("title", {}, g).textContent = c.title + " (" + c.period + ")";
        el("circle", { cx: x, cy: y, r: 15, class: "jr-hit" }, g);
        el("circle", { cx: x, cy: y, r: 11, class: "jr-ring" }, g);
        el("circle", { cx: x, cy: y, r: 6, class: "jr-core" }, g);
        var t = el("text", { x: x + 14, y: y + 4, class: "jr-label" }, g);
        wrap(c.label, LANE_END[s] - (x + 14)).forEach(function (line, k) {
          el("tspan", { x: x + 14, dy: k ? 13 : 0 }, t).textContent = line;
        });
        nodes[c.id] = { g: g, stub: stub, strand: s };
        tops[s] = Math.min(tops[s] || BOTTOM, y);
      });
    });

    // spines and the bus back to the battery
    wire(JX, JY, JX, BY, null, 0, "battery");
    if (tops.maths) { wire(SPINE.maths, JY, JX, JY, "maths", 120, "spine"); wire(SPINE.maths, tops.maths, SPINE.maths, JY, "maths", 300, "spine"); }
    if (tops.programming) wire(JX, tops.programming, JX, JY, "programming", 150, "spine");
    if (tops.brain) { wire(JX, JY, SPINE.brain, JY, "brain", 120, "spine"); wire(SPINE.brain, tops.brain, SPINE.brain, JY, "brain", 300, "spine"); }

    // region labels
    [["maths", 90, 112], ["programming", 330, 66], ["brain science", 506, 236]].forEach(function (r, i) {
      var key = ["maths", "programming", "brain"][i];
      var t = el("text", { x: r[1], y: r[2], class: "jr-region" }, svg);
      t.style.fill = COLOR[key];
      t.textContent = r[0];
    });

    // the spark: a battery at the base of the brain
    var bat = el("g", { class: "jr-battery" }, svg);
    el("path", { d: "M" + JX + " " + BY + " V" + (BY + 6) + " M" + (JX - 16) + " " + (BY + 6) + " H" + (JX + 16) + " M" + (JX - 9) + " " + (BY + 13) + " H" + (JX + 9) + " M" + (JX - 16) + " " + (BY + 20) + " H" + (JX + 16), }, bat);
    var st = el("text", { x: JX + 30, y: BY + 10, class: "jr-spark-label" }, bat);
    el("tspan", { x: JX + 30, dy: 0 }, st).textContent = "the spark";
    el("tspan", { x: JX + 30, dy: 15, class: "jr-dim" }, st).textContent = "powers it all";

    circuitBox.appendChild(svg);

    nodeLayer.addEventListener("click", function (ev) {
      var g = ev.target.closest(".jr-node");
      if (g) pickCourse(g.dataset.id);
    });
    nodeLayer.addEventListener("keydown", function (ev) {
      if (ev.key !== "Enter" && ev.key !== " ") return;
      var g = ev.target.closest(".jr-node");
      if (!g) return;
      ev.preventDefault();
      pickCourse(g.dataset.id);
    });
  }

  // ---- state ----------------------------------------------------------------
  var openStep = null;   // id of the opened step
  var picked = null;     // id of the clicked course
  var info = document.getElementById("jr-info");
  var stepEls = Array.prototype.slice.call(root.querySelectorAll(".jr-step"));

  function stepById(id) {
    return steps.filter(function (s) { return s.id === id; })[0];
  }

  function render() {
    var lit = {};
    var st = openStep && stepById(openStep);
    if (st && st.uses) st.uses.forEach(function (u) { lit[u] = true; });
    if (picked) lit[picked] = true;
    var any = Object.keys(lit).length > 0;

    if (svg) {
      svg.classList.toggle("has-lit", any);
      var litStrands = {};
      Object.keys(nodes).forEach(function (id) {
        var n = nodes[id], on = !!lit[id];
        n.g.classList.toggle("is-lit", on);
        n.g.classList.toggle("is-picked", id === picked);
        n.g.setAttribute("aria-pressed", id === picked ? "true" : "false");
        n.stub.classList.toggle("is-lit", on);
        if (on) litStrands[n.strand] = true;
      });
      wires.forEach(function (w) {
        if (w.kind === "battery") w.el.classList.toggle("is-lit", any);
        if (w.kind === "spine") w.el.classList.toggle("is-lit", !!litStrands[w.strand]);
      });
    }

    stepEls.forEach(function (li) {
      var s = stepById(li.dataset.step);
      var related = !!(picked && s && s.uses && s.uses.indexOf(picked) >= 0);
      li.classList.toggle("is-related", related);
    });

    renderInfo(st);
  }

  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }
  function p(text, cls) {
    var e = document.createElement("p");
    if (cls) e.className = cls;
    e.textContent = text;
    return e;
  }

  function renderInfo(st) {
    if (!info) return;
    clear(info);
    if (picked) {
      var c = byId[picked];
      var where = steps.filter(function (s) { return s.uses && s.uses.indexOf(picked) >= 0; })
        .map(function (s) { return s.title + ", " + s.short; });
      var box = document.createElement("div");
      box.className = "jr-info-course";
      var text = document.createElement("div");
      var t = p(c.title, "jr-info-title");
      t.style.color = COLOR[c.strand];
      text.appendChild(t);
      text.appendChild(p(c.org + " · " + c.period, "jr-info-meta"));
      var used = p("Used at: ", "jr-info-used");
      var span = document.createElement("span");
      span.textContent = where.length ? where.join(" · ") : "not linked to a step yet";
      used.appendChild(span);
      text.appendChild(used);
      box.appendChild(text);
      if (c.cert) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "jr-btn jr-cert-btn";
        b.dataset.cert = c.cert;
        b.dataset.certTitle = c.title;
        b.textContent = "View certificate";
        box.appendChild(b);
      }
      info.appendChild(box);
    } else if (pulsing || openStep === "spark") {
      info.appendChild(p("The spark", "jr-info-title jr-hi"));
      info.appendChild(p("Everything after this ran on it: " + courses.length + " courses across maths, programming and brain science.", "jr-hint"));
    } else if (st && st.uses && st.uses.length) {
      info.appendChild(p(st.title + ", " + st.short + " drew on " + st.uses.length + (st.uses.length === 1 ? " course" : " courses") + ", lit up above.", "jr-info-title"));
      info.appendChild(p("Click a lit course for its certificate and where else it was used.", "jr-hint"));
    } else {
      info.appendChild(p("Click an experience on the left to light up the courses behind it, or click any course in the circuit.", "jr-hint"));
    }
  }

  // ---- steps ----------------------------------------------------------------
  function setStep(id) {
    openStep = id;
    picked = null;
    stepEls.forEach(function (li) {
      var open = li.dataset.step === id;
      li.classList.toggle("is-open", open);
      li.querySelector(".jr-step-btn").setAttribute("aria-expanded", open ? "true" : "false");
      li.querySelector(".jr-panel").hidden = !open;
    });
    render();
  }

  root.addEventListener("click", function (ev) {
    var btn = ev.target.closest(".jr-step-btn");
    if (btn) {
      var id = btn.closest(".jr-step").dataset.step;
      setStep(openStep === id ? null : id);
      return;
    }
    if (ev.target.closest(".jr-pulse-btn")) pulse();
  });

  function pickCourse(id) {
    picked = picked === id ? null : id;
    render();
  }

  // ---- the spark's pulse ----------------------------------------------------
  var pulsing = false, pulseTimer = 0;
  function pulse() {
    if (!svg) return;
    picked = null;
    pulsing = true;
    svg.classList.remove("is-pulsing");
    void svg.getBoundingClientRect();          // restart the animation
    if (!reduceMotion) svg.classList.add("is-pulsing");
    render();
    clearTimeout(pulseTimer);
    pulseTimer = setTimeout(function () {
      svg.classList.remove("is-pulsing");
      pulsing = false;
      render();
    }, 2800);
  }

  // ---- certificate viewer ---------------------------------------------------
  var dialog = document.getElementById("jr-dialog");
  var dialogBody = document.getElementById("jr-dialog-body");
  var dialogTitle = document.getElementById("jr-dialog-title");
  var dialogOpen = document.getElementById("jr-dialog-open");
  var dialogClose = document.getElementById("jr-dialog-close");
  var canDialog = dialog && typeof dialog.showModal === "function";

  function isPdf(url) {
    return /\.pdf($|[?#])/i.test(url);
  }

  function openCertificate(url, title) {
    var small = window.matchMedia("(max-width: 767px)").matches;
    // Phone browsers show embedded PDFs badly, so use the phone's own viewer.
    if (!canDialog || (isPdf(url) && small)) {
      window.open(url, "_blank", "noopener");
      return;
    }
    clear(dialogBody);
    var e;
    if (isPdf(url)) {
      e = document.createElement("iframe");
      e.src = url;
    } else {
      e = document.createElement("img");
      e.src = url;
      e.alt = "Certificate: " + title;
    }
    e.title = "Certificate: " + title;
    dialogBody.appendChild(e);
    dialogTitle.textContent = title + " — certificate";
    dialogOpen.href = url;
    dialog.showModal();
  }

  root.addEventListener("click", function (ev) {
    var b = ev.target.closest(".jr-cert-btn");
    if (b) openCertificate(b.dataset.cert, b.dataset.certTitle);
  });

  if (canDialog) {
    dialogClose.addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("click", function (ev) { if (ev.target === dialog) dialog.close(); });
    dialog.addEventListener("close", function () { clear(dialogBody); });
  }

  // ---- deep links: /about/#iisc opens a step, /about/#neuromatch a course ---
  function openFromHash() {
    var id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    if (stepById(id)) {
      setStep(id);
      document.getElementById(id).scrollIntoView({ block: "center" });
    } else if (byId[id]) {
      openStep = null;
      picked = id;
      render();
      var target = window.matchMedia("(max-width: 639px)").matches ? document.getElementById("pkg-" + id) : circuitBox;
      if (target) {
        var group = target.closest("details");
        if (group) group.open = true;
        target.scrollIntoView({ block: "center" });
      }
    }
  }

  build();
  render();
  window.addEventListener("hashchange", openFromHash);
  openFromHash();
})();
