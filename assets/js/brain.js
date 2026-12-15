// Brain hologram for the home page (canvas#brain-holo).
// A point cloud shaped like a brain, rotating above a projector base.
// Pauses when off screen; starts paused if the visitor prefers reduced motion.
// From 1 Dec to 6 Jan it wears a Santa hat (add ?hat=1 or ?hat=0 to the URL to force it).
(function () {
  const canvas = document.getElementById("brain-holo");
  if (!canvas) return;
  const g = canvas.getContext("2d");
  const toggle = document.getElementById("brain-toggle");
  const label = document.getElementById("brain-state");
  const rgb = (canvas.dataset.rgb || "124,217,92").split(",").map(Number);
  // colour 0 = hologram green, 1 = hat red, 2 = hat white
  const palette = [rgb, [255, 70, 70], [240, 248, 240]];
  const col = (a, c = 0) => {
    const k = palette[c];
    return "rgba(" + k[0] + "," + k[1] + "," + k[2] + "," + a + ")";
  };

  // --- festive season? ---
  const now = new Date();
  const force = new URLSearchParams(window.location.search).get("hat");
  const festive = force !== null ? force === "1" : now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() <= 6);

  // --- build the point cloud (seeded, so it looks the same on every visit) ---
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const dir = () => {
    const u = rnd() * 2 - 1, t = rnd() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    return [s * Math.cos(t), u, s * Math.sin(t)];
  };
  const pts = [];
  for (let i = 0; i < 2600; i++) {
    const k = rnd();
    let [dx, dy, dz] = dir();
    if (k < 0.84) {
      // two cerebral hemispheres, flat on the inside, with folds on the surface
      const side = rnd() < 0.5 ? -1 : 1;
      if (dx * side < 0) dx *= 0.3;
      if (dy < -0.35) dy = -0.35 + (dy + 0.35) * 0.5;
      const r = 1 + 0.07 * Math.sin(9 * dz + 3 * dy) * Math.sin(8 * dy + 5 * dx);
      pts.push([side * 0.25 + dx * 0.36 * r, 0.12 + dy * 0.6 * r, dz * 0.92 * r]);
    } else if (k < 0.95) {
      // cerebellum
      const r = 1 + 0.06 * Math.sin(34 * dy);
      pts.push([dx * 0.42 * r, -0.42 + dy * 0.2 * r, -0.58 + dz * 0.26 * r]);
    } else {
      // brainstem
      const t = rnd() * Math.PI * 2, h = rnd();
      pts.push([Math.cos(t) * 0.09, -0.42 - h * 0.5, -0.22 + Math.sin(t) * 0.09 - h * 0.12]);
    }
  }

  // --- Santa hat: a cone that flops over to one side, a fluffy brim and a pompom ---
  if (festive) {
    const Y0 = 0.55, RX = 0.5, RZ = 0.64, TX = 0.62, TY = 1.62;
    // hide the top of the brain under the hat
    for (let i = pts.length - 1; i >= 0; i--) {
      const [x, y, z] = pts[i];
      if (y > Y0 + 0.03 && (x / RX) ** 2 + (z / RZ) ** 2 < 1) pts.splice(i, 1);
    }
    for (let i = 0; i < 1100; i++) {
      // cone, sampled more densely near the wide base; it rises, then flops sideways
      const h = 1 - Math.sqrt(rnd()), t = rnd() * Math.PI * 2, w = 1 - h;
      const x0 = TX * h ** 2.5, y0 = Y0 + (TY - Y0 + 0.45) * h - 0.45 * h ** 3;
      pts.push([x0 + RX * 0.9 * w * Math.cos(t), y0, RZ * 0.9 * w * Math.sin(t), 1]);
    }
    for (let i = 0; i < 420; i++) {
      // brim: a fat ring around the base
      const t = rnd() * Math.PI * 2, u = rnd() * Math.PI * 2, r = 0.075;
      pts.push([(RX + r * Math.cos(u)) * Math.cos(t), Y0 + r * 1.2 * Math.sin(u), (RZ + r * Math.cos(u)) * Math.sin(t), 2]);
    }
    for (let i = 0; i < 170; i++) {
      // pompom at the tip
      const [dx, dy, dz] = dir(), r = 0.1 * (0.85 + 0.15 * rnd());
      pts.push([TX + 0.03 + dx * r, TY - 0.04 + dy * r, dz * r, 2]);
    }
  }

  // --- drawing ---
  let W = 0;
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.round(canvas.clientWidth * dpr) || 680;
    canvas.width = W;
    canvas.height = W;
  }

  let angle = 0.6;
  function draw(ts) {
    g.clearRect(0, 0, W, W);
    // with the hat on, the brain sits a little lower and smaller so the hat fits
    const cx = W / 2, cy = W * (festive ? 0.55 : 0.44), R = W * (festive ? 0.28 : 0.36), base = W * 0.86;

    // projector light cone and rings
    const cone = g.createLinearGradient(0, base, 0, cy);
    cone.addColorStop(0, col(0.16));
    cone.addColorStop(1, col(0));
    g.fillStyle = cone;
    g.beginPath();
    g.moveTo(cx - W * 0.1, base);
    g.lineTo(cx + W * 0.1, base);
    g.lineTo(cx + R, cy - R * 0.2);
    g.lineTo(cx - R, cy - R * 0.2);
    g.closePath();
    g.fill();
    g.strokeStyle = col(0.7);
    g.lineWidth = Math.max(1, W / 340);
    for (let i = 0; i < 3; i++) {
      g.globalAlpha = 1 - i * 0.3;
      g.beginPath();
      g.ellipse(cx, base + i * W * 0.01, W * (0.12 + i * 0.05), W * (0.022 + i * 0.008), 0, 0, Math.PI * 2);
      g.stroke();
    }
    g.globalAlpha = 1;

    // the brain
    const ca = Math.cos(angle), sa = Math.sin(angle), ct = Math.cos(0.28), st = Math.sin(0.28);
    const scanY = cy + R * 0.9 - ((ts * 0.00018) % 1) * R * 1.9;
    const flick = running && Math.random() < 0.015 ? 0.55 : 1;
    const px = W / 340;
    g.globalCompositeOperation = "lighter";
    for (const p of pts) {
      const x1 = p[0] * ca - p[2] * sa, z1 = p[0] * sa + p[2] * ca;
      const y2 = p[1] * ct - z1 * st, z2 = p[1] * st + z1 * ct;
      const s = 3 / (3 + z2);
      const X = cx + x1 * s * R, Y = cy - y2 * s * R;
      let al = (0.25 + 0.6 * (1 - (z2 + 1) / 2)) * flick;
      if (Math.abs(Y - scanY) < 5 * px) al = Math.min(1, al + 0.5);
      const sz = (0.8 + s * 0.7) * px;
      g.fillStyle = col(al.toFixed(3), p[3] || 0);
      g.fillRect(X, Y, sz, sz);
    }
    g.globalCompositeOperation = "source-over";
    g.fillStyle = col(0.12);
    g.fillRect(cx - R, scanY - px / 2, R * 2, px);
  }

  // --- animation loop, pause button, off-screen pause ---
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let running = !reduce, visible = true, raf = 0, last = 0;

  function frame(ts) {
    const dt = last ? Math.min(ts - last, 50) : 16;
    last = ts;
    if (running) angle += dt * 0.00035;
    draw(ts);
    if (running && visible) raf = requestAnimationFrame(frame);
  }
  function start() {
    cancelAnimationFrame(raf);
    last = 0;
    raf = requestAnimationFrame(frame);
  }
  function setRunning(on) {
    running = on;
    if (toggle) {
      toggle.textContent = on ? "[ pause ]" : "[ spin ]";
      toggle.setAttribute("aria-pressed", String(!on));
    }
    if (label) label.textContent = on ? "rotating" : "paused";
    start();
  }

  resize();
  setRunning(running);
  window.addEventListener("resize", () => { resize(); start(); });
  if (toggle) toggle.addEventListener("click", () => setRunning(!running));
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible) start();
    }).observe(canvas);
  }
})();
